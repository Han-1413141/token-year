"""只看主回合事件的类别、状态和时钟。绝不载入推理条目的内容到特征。"""
from __future__ import annotations

from collections import Counter,defaultdict
from statistics import median

FIELDS = {}
PHASES = {"reason":"推理事件","progress":"进度播报","final":"最终答复","compact":"上下文压缩",
          "async":"异步消息","tool":"工具执行"}
ROLE = {"Reasoning":"reason","ContextCompaction":"compact"}
AGENTS = ("started","interacted","completed","interrupted")
_CLOCK = "只使用可归属主回合的结构事件，区间重叠只算一次。"


def _add(key,title,rule,use,unit="次",domain=None):
    FIELDS["phase_"+key]=(title,rule,use,unit,domain)


for _code,_name in PHASES.items():
    if _code=="tool":
        continue
    if _code=="reason":
        _add("reason_n","推理事件数","只数 Reasoning 的完成事件，不看内容。","与实际推理 Token 的统计口径区分。")
    _add(_code+"_ms",_name+"合并时间",_CLOCK+"用"+_name+"的起止做并集，任一同类缺时钟则缺测。",
         "量化记录到的环节时长，事件可彼此重叠。","毫秒")
    if _code!="async":
        _add(_code+"_share",_name+"占回合时间比例",_CLOCK+"裁切到各自的主回合区间后，合并"+_name+"时长除以全部主回合并集。",
             "比较同一个执行环节的时间占用。","比例")
for _code,_name in (("progress","进度播报"),("final","最终答复")):
    _add(_code+"_first_ms","首次"+_name+"起点等待中位数","有完整时钟且定位到"+_name+"的各主回合，取首条启动距主回合起点的中位数。",
         "区分首条用户可见消息与首 Token 等待。","毫秒")
_add("classified_share","已解释时段占比",_CLOCK+"推理、工具、压缩、进度、异步、答复的并集除以有完整计时的回合并集。",
     "识别还没有对应事件的时间。","比例")
_add("coexist_share","多阶段同时活动占比",_CLOCK+"至少两个不同类别有区间覆盖的时间除以主回合并集。",
     "避免把不同阶段简单相加。","比例")
_add("unexplained_ms","未覆盖时长",_CLOCK+"完整主回合时间中没有以上六类计时覆盖的时间，含用户等待等。","定位记录缺口，不能解释为模型空转。","毫秒")
_add("compact_p50_ms","单次压缩时长中位数","有完整事件起止的上下文压缩时长中位数。","识别阶段性长停顿。","毫秒")
_add("post_compact_net_share","压缩后非缓存读量占比","以同一主回合首次压缩结束为界，之后收到的非缓存读用量占所有主回合非缓存读用量的比例。",
     "观察压缩后的剩余工作量，不能据此估计压缩带来的额外开销。","比例")
_add("async_reply_n","可配时的问卷回填","回合内结构化答复紧跟异步消息的次数，忽略其他执行事件。","判断有多少次互动能观察到间隔。")
_add("async_reply_p50_ms","问卷回填间隔中位数","结构化答复开始到前一条异步消息结束之间的非负间隔。","区分用户参与的时间，从记录无法断定人全程在场。","毫秒")
for _code,_title in zip(AGENTS,("启动","交互","完成","中断")):
    _add("agent_"+_code,"子代理"+_title+"事件","主回合中 SubAgentActivity 的 "+_code+" 事件数。",
         "区别启动与持续交互，事件不等同子回合数或成功数。")
_add("agent_effort_top_share","高档位启动比例","启动记录中明确为 xhigh 或 max 的比例，所有启动均须有档位。","区分主回合和委派的推理档位。","比例")
_add("agent_stepdown_share","委派降档比例","有完整推理档位时，子代理启动档位低于主回合的次数除以启动次数。","观察已有的分档策略，不推断其成本效果。","比例")
_add("service_tier","已记录的服务档位","按主线程回合开始时的已知设置，默认、快速、优先或弹性，跨档为 mixed。","说明实际环境，服务档位不用于还原账单。","分档",("default","fast","priority","flex","standard","mixed"))

ORDER = {k:i for i,k in enumerate(("minimal","low","medium","high","xhigh","max"))}


def capture(t,event,*,answer=None):
    item = event.get("item",{})
    typ = item.get("type")
    kind = ROLE.get(typ)
    if typ=="SubAgentActivity":
        state = item.get("kind")
        if state in AGENTS:
            t.counts["agent_"+state]+=1
        if state=="started":
            effort = item.get("reasoning_effort")
            if type(effort) is str and effort in ORDER:
                t.counts["agent_level"]+=1
                t.counts["agent_top"]+=int(effort in ("xhigh","max"))
                if t.effort in ORDER:
                    t.counts["agent_pair"]+=1
                    t.counts["agent_lower"]+=int(ORDER[effort]<ORDER[t.effort])
        return
    if typ=="AgentMessage":
        kind = ("async" if item.get("delivery")=="async" else
                {"commentary":"progress","final_answer":"final"}.get(item.get("phase")))
    if typ=="UserMessage":
        kind = "answer" if answer else "request"
    if not kind:
        return
    a,b = event.get("started_at_ms"),event.get("completed_at_ms")
    if type(a) is not int or type(b) is not int or not (0<=a<=b<=253402300799999 and b-a<=366*86400000):
        a=b=None
    t.phases.append((kind,a,b))


def _union(spans):
    events=defaultdict(Counter)
    for tag,a,b in spans:
        if b>a:
            events[a][tag]+=1
            events[b][tag]-=1
    sums,active=Counter(),Counter()
    prev=None
    for t,changes in sorted(events.items()):
        if prev is not None and active:
            diff=t-prev
            sums["total"]+=diff
            if len(active)>1:
                sums["multi"]+=diff
            for tag in active:
                sums[tag]+=diff
        for tag,delta in changes.items():
            active[tag]+=delta
            if not active[tag]:
                del active[tag]
        prev=t
    return sums


def _bounds(t):
    if t.end is not None and t.duration is not None:
        end=round(t.end.timestamp()*1000)
        return end-t.duration,end
    return None


def _tool(t):
    from datetime import datetime
    for x in t.tools:
        if x.get("started_at") and x.get("duration_ms") is not None:
            a=round(datetime.fromisoformat(x["started_at"]).timestamp()*1000)
            yield "tool",a,a+x["duration_ms"]
        else:
            yield "tool",None,None


def aggregate(turns):
    """所有有时长主回合的时间分解，分母与分子同时限制在同一批回合中。"""
    clocks, clipped = [], []
    n=Counter()
    raw=Counter()
    missed=Counter()
    sizes=defaultdict(list)
    for t in turns:
        if not (bounds:=_bounds(t)) or not t.observed:
            continue
        lo,hi=bounds
        clocks.append(("active",lo,hi))
        for tag,a,b in [*t.phases,*_tool(t)]:
            if tag not in PHASES:
                continue
            n[tag]+=1
            if a is None:
                missed[tag]+=1
                continue
            raw[tag]+=b-a
            sizes[tag].append(b-a)
            clipped.append((tag,max(a,lo),min(b,hi)))
    lengths=_union(clipped)
    active=_union(clocks)["total"]
    rows=[]
    for tag,label in PHASES.items():
        rows.append({"code":tag,"label":label,"events":n[tag],"timed":len(sizes[tag]),
                     "sum_ms":raw[tag] if sizes[tag] else None,
                     "union_ms":lengths[tag] if sizes[tag] else None,
                     "share":lengths[tag]/active if active and sizes[tag] else None,
                     "p50_ms":median(sizes[tag]) if len(sizes[tag])>=5 else None})
    return {"eligible_turns":len(clocks),"active_ms":active if clocks else None,
            "classified_ms":lengths["total"] if clocks else None,"unknown_ms":active-lengths["total"] if clocks else None,
            "overlap_ms":lengths["multi"] if clocks else None,"unmeasured":sum(missed.values()),"rows":rows}


def _post(turns):
    from datetime import datetime
    post=total=0
    has=False
    for t in turns:
        end=[b for tag,a,b in t.phases if tag=="compact"]
        if end and None in end:
            return None
        after=min(end) if end else None
        has|=after is not None
        if not t.calls or t.counts["usage_discontinuities"]:
            return None
        for c in t.calls:
            if any(k not in c for k in ("input_tokens","output_tokens","cache_read_tokens","recorded_at")):
                return None
            amount=c["input_tokens"]-c["cache_read_tokens"]+c["output_tokens"]
            total+=amount
            if after is not None and datetime.fromisoformat(c["recorded_at"]).timestamp()*1000>=after:
                post+=amount
    return post/total if has and total>0 else None


def extract(turns):
    result=dict.fromkeys(k.removeprefix("phase_") for k in FIELDS)
    def finished():
        return {"phase_"+k:v for k,v in result.items()}
    if not turns or any(not t.observed for t in turns):
        return finished()
    totals=Counter()
    tiers=set()
    spans,ask_gaps=[],[]
    first=defaultdict(list)
    bad=Counter()
    for t in turns:
        totals.update(t.counts)
        tiers.add(t.service_tier)
        before=None
        bounds=_bounds(t)
        early={}
        for tag,a,b in t.phases:
            if tag=="answer" and before is not None and a is not None and a>=before:
                ask_gaps.append(a-before)
            before=b if tag=="async" else None
            if tag not in PHASES:
                continue
            if a is None:
                bad[tag]+=1
                continue
            spans.append((tag,a,b))
            if tag in ("progress","final") and bounds and bounds[0]<=a<=bounds[1]:
                early[tag]=min(early.get(tag,a),a)
        for tag,a in early.items():
            first[tag].append(a-bounds[0])
    if None not in tiers:
        result["service_tier"]=next(iter(tiers)) if len(tiers)==1 else "mixed"
    dur=_union(spans)
    result["reason_n"]=sum(tag=="reason" for tag,a,b in spans)+bad["reason"]
    for tag in PHASES:
        if tag!="tool" and not bad[tag]:
            result[tag+"_ms"]=dur[tag]
    for tag,values in first.items():
        if values and not bad[tag]:
            result[tag+"_first_ms"]=median(values)
    compact=[b-a for tag,a,b in spans if tag=="compact"]
    if compact and not bad["compact"]:
        result["compact_p50_ms"]=median(compact)
        result["post_compact_net_share"]=_post(turns)
    if any(tag=="async" for tag,a,b in spans):
        result["async_reply_n"]=len(ask_gaps)
    if ask_gaps:
        result["async_reply_p50_ms"]=median(ask_gaps)
    details=aggregate(turns)
    active=details["active_ms"]
    if details["eligible_turns"]==len(turns) and active:
        for r in details["rows"]:
            key=r["code"]+"_share"
            if key in result and r["events"]==r["timed"]:
                result[key]=r["share"] if r["events"] else 0
        if not details["unmeasured"]:
            result.update(classified_share=details["classified_ms"]/active,
                          coexist_share=details["overlap_ms"]/active,unexplained_ms=details["unknown_ms"])
    for state in AGENTS:
        result["agent_"+state]=totals["agent_"+state]
    n=totals["agent_started"]
    if n and totals["agent_level"]==n:
        result["agent_effort_top_share"]=totals["agent_top"]/n
    if n and totals["agent_pair"]==n:
        result["agent_stepdown_share"]=totals["agent_lower"]/n
    return finished()
