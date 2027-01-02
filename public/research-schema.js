import { validBrief } from './brief-privacy.js';

// The Worker and local aggregator use the same closed schema. Regenerate just
// the marked metadata with python -B scripts/research-schema.py.
export const ResearchSchema = (() => {
  const version = 2, baseCount = 600;
  const source = [
    // BEGIN task-features/1.3
    ["category","任务主类","request",true,"分档",["coding","writing","research","data","math","translation","planning","creative","support","operations","information","other","unknown"]],
    ["difficulty","事前复杂度档","request",true,"分档",["low","medium","high","unknown"]],
    ["language","文字类型","request",true,"分档",["zh","en","mixed","other","unknown"]],
    ["prompt_size","请求规模","request",true,"分档",["none","xs","s","m","l","xl"]],
    ["has_prompt","首轮输入可见","request",true,"布尔"],
    ["has_context","有背景材料","request",true,"布尔"],
    ["has_constraints","给出明确限制","request",true,"布尔"],
    ["has_acceptance","给出验收条件","request",true,"布尔"],
    ["has_examples","给出示例","request",true,"布尔"],
    ["has_format","指定形式","request",true,"布尔"],
    ["has_decomposition","分步要求","request",true,"布尔"],
    ["has_verification_request","主动要求验证","request",true,"布尔"],
    ["has_source_request","要求来源","request",true,"布尔"],
    ["has_reference_material","材料线索","request",true,"布尔"],
    ["has_attachment","有附件","request",true,"布尔"],
    ["has_code","已有代码","request",true,"布尔"],
    ["has_correction","出现后续纠错","interaction",false,"布尔"],
    ["has_clarification","出现后续澄清","interaction",false,"布尔"],
    ["scan_limited","基本特征扫描受限","interaction",false,"布尔"],
    ["category_origin","分类依据","request",true,"分档",["declared","rule","missing"]],
    ["difficulty_origin","复杂度依据","request",true,"分档",["declared","rule","missing"]],
    ["mode","工作方式","request",true,"分档",["agent","chat","batch","unknown"]],
    ["action_count","动作种类数","request",true,"种"],
    ["deliverable_count","交付类型数","request",true,"种"],
    ["dependency_count","依赖种类数","request",true,"种"],
    ["constraint_count","约束种类数","request",true,"种"],
    ["first_input_form","输入形态","shape",true,"分档",["empty","text","attachment","multimodal"]],
    ["first_truncated","首轮截断","shape",true,"布尔"],
    ["first_numeric_density","数字密度","shape",true,"分档",["none","low","medium","high"]],
    ["first_code_density","代码块占比","shape",true,"分档",["none","low","medium","high"]],
    ["first_longest_line","最长行规模","shape",true,"分档",["none","xs","s","m","l","xl"]],
    ["first_machine_data","机器可读数据迹象","shape",true,"布尔"],
    ["first_paragraphs","段落数","shape",true,"分档",["none","one","few","several","many"]],
    ["first_lines","非空行数","shape",true,"分档",["none","one","few","several","many"]],
    ["first_questions","问题簇","shape",true,"分档",["none","one","few","several","many"]],
    ["first_bullets","列表条目数","shape",true,"分档",["none","one","few","several","many"]],
    ["first_sections","小节数","shape",true,"分档",["none","one","few","several","many"]],
    ["first_fences","围栏代码块数","shape",true,"分档",["none","one","few","several","many"]],
    ["first_links","网络引用数","shape",true,"分档",["none","one","few","several","many"]],
    ["first_table_rows","表格行数","shape",true,"分档",["none","one","few","several","many"]],
    ["first_placeholders","占位符数","shape",true,"分档",["none","one","few","several","many"]],
    ["first_attachments","媒体分片数","shape",true,"分档",["none","one","few","several","many"]],
    ["first_image","包含图像","shape",true,"布尔"],
    ["first_document","包含文档","shape",true,"布尔"],
    ["first_audio","包含音频","shape",true,"布尔"],
    ["first_video","包含视频","shape",true,"布尔"],
    ["intent_create","新建或创作","action",true,"布尔"],
    ["intent_revise","修改或润色","action",true,"布尔"],
    ["intent_extract","提取信息","action",true,"布尔"],
    ["intent_summarize","概括压缩","action",true,"布尔"],
    ["intent_translate","语言转换","action",true,"布尔"],
    ["intent_search","检索资料","action",true,"布尔"],
    ["intent_explain","解释说明","action",true,"布尔"],
    ["intent_reason","分析与推理论证","action",true,"布尔"],
    ["intent_calculate","计算估算","action",true,"布尔"],
    ["intent_diagnose","定位原因","action",true,"布尔"],
    ["intent_fix","修复问题","action",true,"布尔"],
    ["intent_compare","比较对照","action",true,"布尔"],
    ["intent_test","实际试验与复测","action",true,"布尔"],
    ["intent_execute","直接操作","action",true,"布尔"],
    ["intent_review","审阅评估","action",true,"布尔"],
    ["intent_plan","制定方案","action",true,"布尔"],
    ["intent_optimize","优化改进","action",true,"布尔"],
    ["intent_convert","转换格式","action",true,"布尔"],
    ["intent_classify","分类标注","action",true,"布尔"],
    ["intent_merge","合并整合","action",true,"布尔"],
    ["intent_recommend","推荐与决策","action",true,"布尔"],
    ["output_code","代码或脚本","deliverable",true,"布尔"],
    ["output_application","软件成品","deliverable",true,"布尔"],
    ["output_table","表格","deliverable",true,"布尔"],
    ["output_report","报告或文稿","deliverable",true,"布尔"],
    ["output_chart","图表或图示","deliverable",true,"布尔"],
    ["output_slides","演示文稿","deliverable",true,"布尔"],
    ["output_structured","结构化数据","deliverable",true,"布尔"],
    ["output_file","独立文件","deliverable",true,"布尔"],
    ["output_steps","操作步骤","deliverable",true,"布尔"],
    ["output_message","沟通文本","deliverable",true,"布尔"],
    ["output_tests","测试材料","deliverable",true,"布尔"],
    ["output_proof","证明或推导过程","deliverable",true,"布尔"],
    ["output_media","图像或音视频","deliverable",true,"布尔"],
    ["output_list","条目清单","deliverable",true,"布尔"],
    ["needs_external","外部信息源","dependency",true,"布尔"],
    ["needs_freshness","时效性要求","dependency",true,"布尔"],
    ["needs_existing_artifact","依赖已有制品","dependency",true,"布尔"],
    ["needs_environment","指定运行环境","dependency",true,"布尔"],
    ["needs_collaboration","多人协作","dependency",true,"布尔"],
    ["needs_multi_source","多来源材料","dependency",true,"布尔"],
    ["needs_user_input","需要用户补充","dependency",true,"布尔"],
    ["needs_tool","指定工具或接口","dependency",true,"布尔"],
    ["needs_integration","系统对接","dependency",true,"布尔"],
    ["require_traceability","逐项可追溯","dependency",true,"布尔"],
    ["require_reproducibility","可复现要求","dependency",true,"布尔"],
    ["require_precision","数值精度","dependency",true,"布尔"],
    ["require_length","篇幅或条数","dependency",true,"布尔"],
    ["require_time","时限或响应速度","dependency",true,"布尔"],
    ["require_compatibility","兼容性","dependency",true,"布尔"],
    ["require_preservation","保持原有内容","dependency",true,"布尔"],
    ["require_stages","分阶段交付","dependency",true,"布尔"],
    ["require_approval","执行前确认","dependency",true,"布尔"],
    ["require_audience","指定读者","dependency",true,"布尔"],
    ["require_output_only","限制附加说明","dependency",true,"布尔"],
    ["require_template","指定模板或结构","dependency",true,"布尔"],
    ["forbid_execution","禁止实际操作","dependency",true,"布尔"],
    ["forbid_changes","禁止修改","dependency",true,"布尔"],
    ["forbid_external","禁用外部来源","dependency",true,"布尔"],
    ["forbid_disclosure","禁止披露","dependency",true,"布尔"],
    ["workflow_branch","条件分支","workflow",true,"布尔"],
    ["workflow_loop","逐项或批量处理","workflow",true,"布尔"],
    ["workflow_order","明确先后次序","workflow",true,"布尔"],
    ["workflow_parallel","要求并行","workflow",true,"布尔"],
    ["workflow_fallback","失败备选","workflow",true,"布尔"],
    ["workflow_until","以结果触发停止","workflow",true,"布尔"],
    ["workflow_open_choice","授权自主选择的表述","workflow",true,"布尔"],
    ["workflow_scope_fence","明确限定范围","workflow",true,"布尔"],
    ["workflow_alternatives","提出多个方案","workflow",true,"布尔"],
    ["criterion_quantified","定量门槛","workflow",true,"布尔"],
    ["criterion_edge_cases","边界与异常情形","workflow",true,"布尔"],
    ["criterion_countercheck","反证与质疑","workflow",true,"布尔"],
    ["criterion_tradeoffs","多目标取舍","workflow",true,"布尔"],
    ["criterion_uncertainty","报告不确定性","workflow",true,"布尔"],
    ["criterion_independent_check","独立交叉检查","workflow",true,"布尔"],
    ["criterion_minimize_cost","节约预算要求","workflow",true,"布尔"],
    ["criterion_cross_language","跨语言交付","workflow",true,"布尔"],
    ["dialogue_scan_limited","对话扫描受限","interaction",false,"布尔"],
    ["dialogue_user_messages","用户消息数","interaction",false,"次"],
    ["dialogue_assistant_messages","助手消息数","interaction",false,"次"],
    ["dialogue_followups","用户续轮数","interaction",false,"次"],
    ["dialogue_first_speaker","起始角色","interaction",false,"分档",["user","assistant"]],
    ["dialogue_last_speaker","末尾角色","interaction",false,"分档",["user","assistant"]],
    ["dialogue_consecutive_users","用户连续发言","interaction",false,"次"],
    ["dialogue_consecutive_assistants","助手连续发言","interaction",false,"次"],
    ["dialogue_replies","用户后接助手","interaction",false,"次"],
    ["dialogue_followups_after_reply","回答后续轮","interaction",false,"次"],
    ["dialogue_followup_questions","续轮提问","interaction",false,"次"],
    ["dialogue_corrections_after_reply","回答后纠错","interaction",false,"次"],
    ["dialogue_clarification_replies","澄清请求后用户接话","interaction",false,"次"],
    ["dialogue_clarification_answers","澄清后明确作答迹象","interaction",false,"次"],
    ["dialogue_user_repeats","相邻用户重复","interaction",false,"次"],
    ["dialogue_user_near_repeats","相邻用户近重复","interaction",false,"次"],
    ["dialogue_output_shape","末次输出形态","interaction",false,"分档",["json","code","table","list","heading","plain","media"]],
    ["dialogue_output_shape_changes","输出形态变化","interaction",false,"次"],
    ["dialogue_output_size","末次回答长度","interaction",false,"分档",["xs","s","m","l","xl"]],
    ["dialogue_length_ratio","输出输入长度比","interaction",false,"分档",["shorter","similar","longer","much_longer"]],
    ["dialogue_output_growth","末次相对首次回答篇幅","interaction",false,"分档",["shrunk","stable","grew"]],
    ["dialogue_mixed_structure_outputs","复合结构回答","interaction",false,"次"],
    ["dialogue_corrections","用户纠错","interaction",false,"次"],
    ["dialogue_supplements","用户补充","interaction",false,"次"],
    ["dialogue_expansions","扩大范围","interaction",false,"次"],
    ["dialogue_redos","要求重做","interaction",false,"次"],
    ["dialogue_continuations","要求继续","interaction",false,"次"],
    ["dialogue_confirmations","用户明确确认","interaction",false,"次"],
    ["dialogue_narrowings","缩小范围","interaction",false,"次"],
    ["dialogue_format_changes","要求改变格式","interaction",false,"次"],
    ["dialogue_verification_requests","后续要求核验","interaction",false,"次"],
    ["dialogue_shorten_requests","要求精简","interaction",false,"次"],
    ["dialogue_detail_requests","要求展开","interaction",false,"次"],
    ["dialogue_assistant_questions","助手提问","interaction",false,"次"],
    ["dialogue_clarification_requests","助手请求澄清","interaction",false,"次"],
    ["dialogue_verification_statements","助手报告核验","interaction",false,"次"],
    ["dialogue_uncertainty_statements","助手表达不确定","interaction",false,"次"],
    ["dialogue_limitation_statements","助手说明限制","interaction",false,"次"],
    ["dialogue_output_json","回答含JSON 形态","interaction",false,"次"],
    ["dialogue_output_code","回答含代码围栏","interaction",false,"次"],
    ["dialogue_output_table","回答含表格","interaction",false,"次"],
    ["dialogue_output_list","回答含列表","interaction",false,"次"],
    ["dialogue_output_heading","回答含标题","interaction",false,"次"],
    ["dialogue_output_link","回答含网络链接","interaction",false,"次"],
    ["dialogue_output_math","回答含数学排版","interaction",false,"次"],
    ["model_label","模型归属","usage",false,"模型别名"],
    ["known_models","已识别模型数","usage",false,"种"],
    ["model_identification","模型可识别率","usage",false,"比例"],
    ["calls","记录的模型调用数","usage",false,"次"],
    ["tool_calls","记录的工具调用数","usage",false,"次"],
    ["call_failures","调用失败数","usage",false,"次"],
    ["retry_calls","重试调用数","usage",false,"次"],
    ["tool_failures","工具失败数","usage",false,"次"],
    ["tool_call_ratio","工具与模型调用比","usage",false,"倍"],
    ["tool_search_count","检索工具次数","usage",false,"次"],
    ["tool_web_count","网页获取工具次数","usage",false,"次"],
    ["tool_code_count","代码执行工具次数","usage",false,"次"],
    ["tool_file_count","文件操作工具次数","usage",false,"次"],
    ["tool_terminal_count","终端工具次数","usage",false,"次"],
    ["tool_browser_count","浏览器工具次数","usage",false,"次"],
    ["tool_database_count","数据库工具次数","usage",false,"次"],
    ["tool_other_count","其他工具次数","usage",false,"次"],
    ["error_rate_limit_count","限流次数","usage",false,"次"],
    ["error_timeout_count","超时次数","usage",false,"次"],
    ["error_server_count","服务端故障次数","usage",false,"次"],
    ["error_client_count","客户端故障次数","usage",false,"次"],
    ["error_safety_count","安全限制次数","usage",false,"次"],
    ["error_other_count","其他或未分类故障次数","usage",false,"次"],
    ["input_tokens","总输入量","usage",false,"Token"],
    ["output_tokens","总输出量","usage",false,"Token"],
    ["cache_read_tokens","缓存读取量","usage",false,"Token"],
    ["cache_write_tokens","缓存写入量","usage",false,"Token"],
    ["reasoning_tokens","推理量","usage",false,"Token"],
    ["uncached_input_tokens","普通输入量","usage",false,"Token"],
    ["non_reasoning_tokens","非推理输出量","usage",false,"Token"],
    ["total_tokens","任务总用量","usage",false,"Token"],
    ["cache_hit_share","缓存读比例","usage",false,"比例"],
    ["reasoning_share","推理占比","usage",false,"比例"],
    ["output_input_multiple","输出输入比","usage",false,"倍"],
    ["output_per_second","每调用秒输出量","usage",false,"Token/秒"],
    ["sum_call_ms","累计调用时长","usage",false,"毫秒"],
    ["sum_tool_ms","累计工具时长","usage",false,"毫秒"],
    ["wall_ms","任务总历时","usage",false,"毫秒"],
    ["human_ms","人工参与时长","usage",false,"毫秒"],
    ["rework_ms","人工返工时长","usage",false,"毫秒"],
    ["rework_share","返工占人工比例","usage",false,"比例"],
    ["coverage_input","输入量覆盖率","coverage",false,"比例"],
    ["coverage_output","输出量覆盖率","coverage",false,"比例"],
    ["coverage_cost","费用覆盖率","coverage",false,"比例"],
    ["coverage_state","状态覆盖率","coverage",false,"比例"],
    ["coverage_retry","重试标志覆盖率","coverage",false,"比例"],
    ["coverage_duration","耗时覆盖率","coverage",false,"比例"],
    ["coverage_ttft","首 Token 等待覆盖率","coverage",false,"比例"],
    ["coverage_started","调用时刻覆盖率","coverage",false,"比例"],
    ["coverage_cache_read","缓存读取覆盖率","coverage",false,"比例"],
    ["coverage_cache_write","缓存写入覆盖率","coverage",false,"比例"],
    ["coverage_reasoning","推理量覆盖率","coverage",false,"比例"],
    ["coverage_tool_state","工具状态覆盖率","coverage",false,"比例"],
    ["coverage_tool_duration","工具耗时覆盖率","coverage",false,"比例"],
    ["usage_gap_reported","日志明确存在缺口","coverage",false,"布尔"],
    ["bill_source","计价来源","cost",false,"分档",["billed","estimated","missing"]],
    ["billed_calls","有账单调用数","cost",false,"次"],
    ["estimated_calls","按量估价调用数","cost",false,"次"],
    ["unpriced_calls","未定价调用数","cost",false,"次"],
    ["model_cost_usd","模型调用合计费用","cost",false,"美元"],
    ["tool_cost_usd","工具单列费用","cost",false,"美元"],
    ["other_cost_usd","额外费用","cost",false,"美元"],
    ["task_cost_usd","完整任务费用","cost",false,"美元"],
    ["model_cost_per_million","每百万综合 Token 费用","cost",false,"美元"],
    ["failed_call_usd","失败调用开销","cost",false,"美元"],
    ["retry_call_usd","重试调用开销","cost",false,"美元"],
    ["outcome","任务结果","quality",false,"分档",["success","partial","failed","abandoned","unknown"]],
    ["evaluation","验收方式","quality",false,"分档",["tests","review","benchmark","user","unspecified"]],
    ["independent_review","有独立验收证据","quality",false,"布尔"],
    ["verified_success","独立通过","quality",false,"布尔"],
    ["rating","用户评分","quality",false,"分"],
    ["checks_total","验收检查数","quality",false,"次"],
    ["checks_passed","验收检查通过数","quality",false,"次"],
    ["check_pass_share","验收检查通过率","quality",false,"比例"],
    ["call_input_peak_tokens","单次输入峰值","trajectory",false,"Token"],
    ["call_input_peak_position","首次输入峰值位置","trajectory",false,"比例"],
    ["call_input_peak_multiple","输入峰值相对首轮倍数","trajectory",false,"倍"],
    ["call_input_growth_share","输入增长步数占比","trajectory",false,"比例"],
    ["call_input_largest_rise_tokens","最大单步输入增量","trajectory",false,"Token"],
    ["call_input_largest_drop_tokens","最大单步输入降幅","trajectory",false,"Token"],
    ["call_input_net_change_tokens","首末输入差","trajectory",false,"Token"],
    ["call_input_last_change_tokens","末步输入差","trajectory",false,"Token"],
    ["call_output_last_change_tokens","末步输出差","trajectory",false,"Token"],
    ["call_output_peak_tokens","单次输出峰值","trajectory",false,"Token"],
    ["call_output_final_share","末次输出占比","trajectory",false,"比例"],
    ["call_cost_peak_share","最贵调用费用占比","trajectory",false,"比例"],
    ["call_input_tail_share","尾段调用输入量占比","trajectory",false,"比例"],
    ["call_output_tail_share","尾段调用输出量占比","trajectory",false,"比例"],
    ["call_cost_tail_share","尾段调用费用占比","trajectory",false,"比例"],
    ["call_duration_tail_share","尾段调用时长占比","trajectory",false,"比例"],
    ["call_duration_p50_ms","调用时长第50百分位","trajectory",false,"毫秒"],
    ["call_duration_p95_ms","调用时长第95百分位","trajectory",false,"毫秒"],
    ["call_duration_peak_ms","调用时长峰值","trajectory",false,"毫秒"],
    ["call_ttft_p50_ms","首个 Token 等待时长第50百分位","trajectory",false,"毫秒"],
    ["call_ttft_p95_ms","首个 Token 等待时长第95百分位","trajectory",false,"毫秒"],
    ["call_ttft_peak_ms","首个 Token 等待时长峰值","trajectory",false,"毫秒"],
    ["tool_duration_p95_ms","工具时长第95百分位","trajectory",false,"毫秒"],
    ["call_ttft_duration_share","首个 Token 等待占比","trajectory",false,"比例"],
    ["call_retry_cost_share","重试调用费用占比","trajectory",false,"比例"],
    ["call_retry_duration_share","重试调用时长占比","trajectory",false,"比例"],
    ["call_retry_streak_max","最长连续重试调用次数","trajectory",false,"次"],
    ["call_failure_cost_share","失败调用费用占比","trajectory",false,"比例"],
    ["call_failure_duration_share","失败调用时长占比","trajectory",false,"比例"],
    ["call_failure_streak_max","最长连续失败调用次数","trajectory",false,"次"],
    ["tool_failure_cost_share","失败工具执行费用占比","trajectory",false,"比例"],
    ["tool_failure_duration_share","失败工具执行时长占比","trajectory",false,"比例"],
    ["tool_failure_streak_max","最长连续失败工具执行次数","trajectory",false,"次"],
    ["call_retry_amplification","重试放大倍数","trajectory",false,"倍"],
    ["call_failure_recovery_count","失败后紧接成功次数","trajectory",false,"次"],
    ["call_failure_retry_success_count","失败后重试成功次数","trajectory",false,"次"],
    ["call_model_switch_count","模型切换次数","trajectory",false,"次"],
    ["call_model_return_count","切回已用模型次数","trajectory",false,"次"],
    ["call_failure_switch_count","失败后切换模型次数","trajectory",false,"次"],
    ["call_failure_switch_success_count","失败后换模成功次数","trajectory",false,"次"],
    ["tool_kind_variety","工具类别数","trajectory",false,"种"],
    ["tool_kind_top_share","最常用工具类别占比","trajectory",false,"比例"],
    ["tool_kind_repeat_share","相邻同类工具占比","trajectory",false,"比例"],
    ["tool_kind_streak_max","最长同类工具连续次数","trajectory",false,"次"],
    ["tool_failure_next_failure_share","工具失败后再次失败占比","trajectory",false,"比例"],
    ["tool_failure_same_kind_recovery_count","工具失败后同类成功次数","trajectory",false,"次"],
    ["call_active_ms","调用区间并集时长","trajectory",false,"毫秒"],
    ["call_overlap_ms","调用并行时长","trajectory",false,"毫秒"],
    ["call_concurrency_peak","调用并发峰值","trajectory",false,"次"],
    ["call_active_wall_share","调用活动时长占比","trajectory",false,"比例"],
    ["tool_active_ms","工具执行区间并集时长","trajectory",false,"毫秒"],
    ["tool_overlap_ms","工具执行并行时长","trajectory",false,"毫秒"],
    ["tool_concurrency_peak","工具执行并发峰值","trajectory",false,"次"],
    ["tool_active_wall_share","工具执行活动时长占比","trajectory",false,"比例"],
    ["call_tool_overlap_ms","调用与工具同时活跃时长","trajectory",false,"毫秒"],
    ["context_prior_work","承接先前工作","context",true,"布尔"],
    ["context_bare_reference","用指示词代指对象","context",true,"布尔"],
    ["context_symptom","描述异常现象","context",true,"布尔"],
    ["context_symptom_expected","异常与期望行为并列","context",true,"布尔"],
    ["context_symptom_trigger","异常触发条件","context",true,"布尔"],
    ["context_symptom_attempt","已尝试排障","context",true,"布尔"],
    ["context_delegate_action","明确委托代办","context",true,"布尔"],
    ["context_explain_only","只需解释","context",true,"布尔"],
    ["context_no_checkin","明确减少往返确认","context",true,"布尔"],
    ["context_human_step","保留本人操作","context",true,"布尔"],
    ["context_end_to_end","要求完整交付","context",true,"布尔"],
    ["context_delivery_location","指定交付去处","context",true,"布尔"],
    ["context_ref_path","路径或目录引用","context",true,"布尔"],
    ["context_ref_file","文件引用","context",true,"布尔"],
    ["context_ref_web","网页对象引用","context",true,"布尔"],
    ["context_ref_sheet","表格材料引用","context",true,"布尔"],
    ["context_ref_code","程序材料引用","context",true,"布尔"],
    ["context_ref_document","文稿材料引用","context",true,"布尔"],
    ["turns_started","发起回合","native",false,"次"],
    ["turns_completed","自然结束回合","native",false,"次"],
    ["turns_aborted","中止回合","native",false,"次"],
    ["turns_open","未观察到结束","native",false,"次"],
    ["turns_resumed","中断后恢复","native",false,"次"],
    ["turns_user_led","有用户输入的回合","native",false,"次"],
    ["midturn_messages","回合内追加指令","native",false,"次"],
    ["answer_batches","结构化答复批次","native",false,"次"],
    ["answered_items","答复问题数","native",false,"次"],
    ["progress_messages","进度消息","native",false,"次"],
    ["async_messages","异步消息","native",false,"次"],
    ["final_messages","最终答复数","native",false,"次"],
    ["context_compactions","上下文压缩","native",false,"次"],
    ["usage_replays","重复用量快照","native",false,"次"],
    ["usage_discontinuities","累计量不连续","native",false,"次"],
    ["turn_active_ms","已结束回合用时","native",false,"毫秒"],
    ["turn_idle_share","回合间空档占比","native",false,"比例"],
    ["turn_ttft_p50_ms","回合首 Token 等待中位数","native",false,"毫秒"],
    ["turn_ttft_p90_ms","回合首 Token 等待 P90","native",false,"毫秒"],
    ["turn_ttft_n","有首 Token 记录的回合","native",false,"次"],
    ["turn_duration_p50_ms","典型回合用时","native",false,"毫秒"],
    ["effort_max_share","最高推理档占比","native",false,"比例"],
    ["context_peak_share","最大上下文占用比","native",false,"比例"],
    ["tool_observed_failures","可见工具失败数","native",false,"次"],
    ["tool_observed_error_share","已知工具失败比例","native",false,"比例"],
    ["shell_nonzero","非零退出命令","native",false,"次"],
    ["mcp_executions","MCP 执行数","native",false,"次"],
    ["image_views","图片查看数","native",false,"次"],
    ["patch_entries","变更条目","native",false,"次"],
    ["patch_adds","新增条目","native",false,"次"],
    ["patch_updates","更新条目","native",false,"次"],
    ["patch_deletes","删除条目","native",false,"次"],
    ["turns_steered","中途追加过指令的回合","native",false,"次"],
    ["turns_steered_share","中途追加指令比例","native",false,"比例"],
    ["post_steer_token_share","追加后用量占比","native",false,"比例"],
    ["aborted_token_share","中止回合用量占比","native",false,"比例"],
    ["turn_token_top_share","最重回合占比","native",false,"比例"],
    ["noncache_plus_output","除缓存读取外的用量","native",false,"Token"],
    ["subagent_threads","关联子线程数","native",false,"次"],
    ["subagent_turns","关联子回合","native",false,"次"],
    ["subagent_usage_coverage","子回合用量覆盖率","native",false,"比例"],
    ["subagent_tokens","子代理可归属用量","native",false,"Token"],
    ["family_tokens","含子代理的已观测用量","native",false,"Token"],
    ["subagent_token_share","子代理用量占比","native",false,"比例"],
    ["std_model","公开模型代号","standard",false,"分档",["luna6","luna56","terra61","terra56","sol6","sol61","sol62","sol56","astra6","astra62","astra63","mixed"]],
    ["std_coverage","标准价覆盖率","standard",false,"比例"],
    ["std_credits","主线程标准积分","standard",false,"标准积分"],
    ["std_api_usd","主线程 API 标准价参考","standard",false,"美元"],
    ["std_input_share","标准积分中未命中输入占比","standard",false,"比例"],
    ["std_cache_share","标准积分中缓存读占比","standard",false,"比例"],
    ["std_output_share","标准积分中输出占比","standard",false,"比例"],
    ["std_reason_share","标准积分中推理占比","standard",false,"比例"],
    ["std_cold_factor","缓存全失效换价倍数","standard",false,"倍"],
    ["std_first_share","首条增量标准积分占比","standard",false,"比例"],
    ["std_p50","单条增量标准积分中位数","standard",false,"标准积分"],
    ["std_peak_share","最贵增量标准积分占比","standard",false,"比例"],
    ["std_late_share","后半段增量标准积分占比","standard",false,"比例"],
    ["std_per_minute","每分钟主线程标准积分","standard",false,"积分/分"],
    ["std_unit_per_million","每百万总用量的标准积分","standard",false,"积分/百万 Token"],
    ["pattern_scan_limited","工作方式扫描受限","patterns",false,"布尔"],
    ["pattern_mid_n","回合内追加可观察数","patterns",false,"次"],
    ["pattern_mid_text_n","回合内追加可读指令数","patterns",false,"次"],
    ["pattern_mid_material","回合内追加带材料","patterns",false,"次"],
    ["pattern_mid_correction","回合内追加明确纠错","patterns",false,"次"],
    ["pattern_mid_expansion","回合内追加明确加项","patterns",false,"次"],
    ["pattern_mid_approval","回合内追加明确同意","patterns",false,"次"],
    ["pattern_mid_continue_only","回合内追加单独要求继续","patterns",false,"次"],
    ["pattern_mid_progress","回合内追加询问进度","patterns",false,"次"],
    ["pattern_mid_stop","回合内追加叫停或暂缓","patterns",false,"次"],
    ["pattern_next_n","下一回合开头可观察数","patterns",false,"次"],
    ["pattern_next_text_n","下一回合开头可读指令数","patterns",false,"次"],
    ["pattern_next_material","下一回合开头带材料","patterns",false,"次"],
    ["pattern_next_correction","下一回合开头明确纠错","patterns",false,"次"],
    ["pattern_next_expansion","下一回合开头明确加项","patterns",false,"次"],
    ["pattern_next_approval","下一回合开头明确同意","patterns",false,"次"],
    ["pattern_next_continue_only","下一回合开头单独要求继续","patterns",false,"次"],
    ["pattern_next_progress","下一回合开头询问进度","patterns",false,"次"],
    ["pattern_next_stop","下一回合开头叫停或暂缓","patterns",false,"次"],
    ["pattern_next_reference","下一回合承接旧工作","patterns",false,"次"],
    ["pattern_next_new_goal","下一回合明示换目标","patterns",false,"次"],
    ["pattern_next_repeat_n","可比较的相邻开场","patterns",false,"次"],
    ["pattern_next_repeat","相邻回合重复发起","patterns",false,"次"],
    ["pattern_late_constraint_n","可观察后补限定条件","patterns",false,"次"],
    ["pattern_late_constraint","追加才提到限定条件","patterns",false,"次"],
    ["pattern_late_acceptance_n","可观察后补验收标准","patterns",false,"次"],
    ["pattern_late_acceptance","追加才提到验收标准","patterns",false,"次"],
    ["pattern_late_format_n","可观察后补输出形式","patterns",false,"次"],
    ["pattern_late_format","追加才提到输出形式","patterns",false,"次"],
    ["pattern_late_verification_n","可观察后补核验要求","patterns",false,"次"],
    ["pattern_late_verification","追加才提到核验要求","patterns",false,"次"],
    ["pattern_verify_requests","提出核验的回合","patterns",false,"次"],
    ["pattern_verify_final_n","有可读最终答复的核验回合","patterns",false,"次"],
    ["pattern_verify_report","要求核验后报告检查","patterns",false,"次"],
    ["pattern_verify_unchecked","要求核验后说明未检查","patterns",false,"次"],
    ["pattern_verify_followup_n","报告核验后可观察反馈","patterns",false,"次"],
    ["pattern_verify_again","报告核验后再次要求检查","patterns",false,"次"],
    ["pattern_verify_followup_correction","报告核验后出现纠错","patterns",false,"次"],
    ["pattern_async_turns","含异步消息的回合","patterns",false,"次"],
    ["pattern_async_with_answer","异步与回填同现","patterns",false,"次"],
    ["pattern_async_question_n","有后文的异步提问","patterns",false,"次"],
    ["pattern_async_answer_next","异步提问后紧接问答回填","patterns",false,"次"],
    ["pattern_async_direct_next","异步提问后紧接普通消息","patterns",false,"次"],
    ["turn_usage_coverage","主回合用量覆盖率","workload",false,"比例"],
    ["fresh_input_tokens","未读缓存输入量","workload",false,"Token"],
    ["initial_fresh_input_share","回合首次未读缓存输入占比","workload",false,"比例"],
    ["followup_fresh_input_tokens","回合内后续未读缓存输入量","workload",false,"Token"],
    ["followup_cache_hit_share","回合内后续缓存读比例","workload",false,"比例"],
    ["followup_zero_cache_input_share","后续完全未读缓存的输入占比","workload",false,"比例"],
    ["followup_input_excess_share","后续输入超过起点的部分占比","workload",false,"比例"],
    ["reasoning_noncache_share","推理占净用量比例","workload",false,"比例"],
    ["reasoning_call_share","有推理用量的调用占比","workload",false,"比例"],
    ["reasoning_peak_share","最大一次推理占比","workload",false,"比例"],
    ["call_fresh_p50_tokens","单次未读缓存输入 P50","workload",false,"Token"],
    ["call_fresh_p90_tokens","单次未读缓存输入 P90","workload",false,"Token"],
    ["call_fresh_top_decile_share","单次未读缓存输入最高一成占比","workload",false,"比例"],
    ["call_reasoning_p50_tokens","单次推理 P50","workload",false,"Token"],
    ["call_reasoning_p90_tokens","单次推理 P90","workload",false,"Token"],
    ["call_reasoning_top_decile_share","单次推理最高一成占比","workload",false,"比例"],
    ["turn_noncache_p50_tokens","主回合净用量 P50","workload",false,"Token"],
    ["turn_noncache_p90_tokens","主回合净用量 P90","workload",false,"Token"],
    ["turn_noncache_top_decile_share","主回合净用量最高一成占比","workload",false,"比例"],
    ["turn_noncache_top_share","最重回合净用量占比","workload",false,"比例"],
    ["turn_noncache_late_multiple","后半程与前半程净用量之比","workload",false,"倍"],
    ["turn_noncache_rise_share","净用量上升的相邻回合占比","workload",false,"比例"],
    ["turn_duration_p90_ms","主回合耗时 P90","workload",false,"毫秒"],
    ["turn_timing_coverage","主回合计时覆盖率","workload",false,"比例"],
    ["turn_noncache_per_minute","主回合每分钟净用量","workload",false,"Token/分钟"],
    ["turn_tool_active_share","主回合内工具活动占比","workload",false,"比例"],
    ["turn_tool_parallel_share","工具活动中并行的时间占比","workload",false,"比例"],
    ["failed_tool_active_ms","明确失败工具活动时长","workload",false,"毫秒"],
    ["failed_tool_only_ms","仅失败工具活跃时长","workload",false,"毫秒"],
    ["failed_tool_turns","有明确工具失败的主回合数","workload",false,"次"],
    ["failed_tool_top_turn_share","单回合失败集中度","workload",false,"比例"],
    ["failed_turn_later_success_share","失败后另有工具成功的回合比例","workload",false,"比例"],
    ["post_failure_noncache_share","工具失败后记录的净用量占比","workload",false,"比例"],
    ["subagent_input_tokens","子代理总输入","workload",false,"Token"],
    ["subagent_fresh_input_tokens","子代理未读缓存输入","workload",false,"Token"],
    ["subagent_output_tokens","子代理总输出","workload",false,"Token"],
    ["subagent_reasoning_tokens","子代理推理量","workload",false,"Token"],
    ["subagent_noncache_plus_output","子代理净用量","workload",false,"Token"],
    ["subagent_cache_hit_share","子代理缓存读比例","workload",false,"比例"],
    ["subagent_reasoning_share","子代理推理占比","workload",false,"比例"],
    ["family_noncache_plus_output","含子代理的净用量","workload",false,"Token"],
    ["subagent_noncache_share","子代理净用量占比","workload",false,"比例"],
    ["subagent_top_thread_share","最重子线程净用量占比","workload",false,"比例"],
    ["subagent_thread_median_tokens","子线程净用量中位数","workload",false,"Token"],
    ["subagent_aborted_noncache_share","中止子回合净用量占比","workload",false,"比例"],
    ["subagent_timing_coverage","子回合计时覆盖率","workload",false,"比例"],
    ["subagent_active_ms","子代理活动时长","workload",false,"毫秒"],
    ["subagent_parallel_ms","多子线程并行时长","workload",false,"毫秒"],
    ["main_subagent_overlap_ms","主线程与子代理重叠时长","workload",false,"毫秒"],
    ["subagent_outside_main_ms","主回合外的子代理活动时长","workload",false,"毫秒"],
    ["family_active_ms","主子回合总活动时长","workload",false,"毫秒"],
    ["subagent_concurrency_peak","子线程并发峰值","workload",false,"个"],
    ["subagent_concurrency_mean","活跃期间平均子线程数","workload",false,"个"],
    ["main_with_subagent_share","主回合内有子代理活动的时间占比","workload",false,"比例"],
    ["cadence_notice_time_coverage","用量通知时间覆盖率","cadence",false,"比例"],
    ["cadence_timed_turn_share","可分时段的主回合占比","cadence",false,"比例"],
    ["cadence_gap_n","可观察的通知间隔数","cadence",false,"次"],
    ["cadence_gap_coverage","相邻通知间隔覆盖率","cadence",false,"比例"],
    ["cadence_gap_zero_share","同时到达的相邻通知占比","cadence",false,"比例"],
    ["cadence_gap_p50_ms","用量通知间隔中位数","cadence",false,"毫秒"],
    ["cadence_gap_p95_ms","用量通知间隔 P95","cadence",false,"毫秒"],
    ["cadence_gap_peak_ms","最长用量通知间隔","cadence",false,"毫秒"],
    ["cadence_long_gap_share","长间隔次数占比","cadence",false,"比例"],
    ["cadence_long_gap_ms","长间隔覆盖时长","cadence",false,"毫秒"],
    ["cadence_long_gap_time_share","长间隔占通知间隔总时长比例","cadence",false,"比例"],
    ["cadence_long_gap_tool_share","长间隔内可见工具活动占比","cadence",false,"比例"],
    ["cadence_long_gap_uncovered_peak_ms","长间隔内最长连续无可见工具时长","cadence",false,"毫秒"],
    ["cadence_long_gap_output_share","长间隔后通知的输出占比","cadence",false,"比例"],
    ["cadence_long_gap_reasoning_share","长间隔后通知的推理占比","cadence",false,"比例"],
    ["cadence_notices_per_minute","主回合每分钟用量通知数","cadence",false,"次/分钟"],
    ["cadence_first_notice_p50_ms","首次用量通知等待中位数","cadence",false,"毫秒"],
    ["cadence_after_last_notice_p50_ms","末次通知至回合结束中位数","cadence",false,"毫秒"],
    ["cadence_ttft_time_share","首 Token 等待占回合时间比例","cadence",false,"比例"],
    ["cadence_first_tool_n","可观察首个工具时间的回合数","cadence",false,"次"],
    ["cadence_first_tool_p50_ms","首次启动工具等待中位数","cadence",false,"毫秒"],
    ["cadence_after_last_tool_p50_ms","末个工具完成至回合结束中位数","cadence",false,"毫秒"],
    ["cadence_outside_tool_upper_ms","可见工具活动之外的时长上界","cadence",false,"毫秒"],
    ["cadence_outside_tool_peak_ms","最长连续无可见工具时长","cadence",false,"毫秒"],
    ["cadence_late_notices_share","回合后半程用量通知数占比","cadence",false,"比例"],
    ["cadence_late_input_share","回合后半程输入量占比","cadence",false,"比例"],
    ["cadence_late_fresh_share","回合后半程未读缓存输入量占比","cadence",false,"比例"],
    ["cadence_late_output_share","回合后半程输出量占比","cadence",false,"比例"],
    ["cadence_late_reasoning_share","回合后半程推理量占比","cadence",false,"比例"],
    ["cadence_tail_notices_share","回合最后四分之一时段用量通知数占比","cadence",false,"比例"],
    ["cadence_tail_input_share","回合最后四分之一时段输入量占比","cadence",false,"比例"],
    ["cadence_tail_fresh_share","回合最后四分之一时段未读缓存输入量占比","cadence",false,"比例"],
    ["cadence_tail_output_share","回合最后四分之一时段输出量占比","cadence",false,"比例"],
    ["cadence_tail_reasoning_share","回合最后四分之一时段推理量占比","cadence",false,"比例"],
    ["phase_reason_n","推理事件数","phases",false,"次"],
    ["phase_reason_ms","推理事件合并时间","phases",false,"毫秒"],
    ["phase_reason_share","推理事件占回合时间比例","phases",false,"比例"],
    ["phase_progress_ms","进度播报合并时间","phases",false,"毫秒"],
    ["phase_progress_share","进度播报占回合时间比例","phases",false,"比例"],
    ["phase_final_ms","最终答复合并时间","phases",false,"毫秒"],
    ["phase_final_share","最终答复占回合时间比例","phases",false,"比例"],
    ["phase_compact_ms","上下文压缩合并时间","phases",false,"毫秒"],
    ["phase_compact_share","上下文压缩占回合时间比例","phases",false,"比例"],
    ["phase_async_ms","异步消息合并时间","phases",false,"毫秒"],
    ["phase_progress_first_ms","首次进度播报起点等待中位数","phases",false,"毫秒"],
    ["phase_final_first_ms","首次最终答复起点等待中位数","phases",false,"毫秒"],
    ["phase_classified_share","已解释时段占比","phases",false,"比例"],
    ["phase_coexist_share","多阶段同时活动占比","phases",false,"比例"],
    ["phase_unexplained_ms","未覆盖时长","phases",false,"毫秒"],
    ["phase_compact_p50_ms","单次压缩时长中位数","phases",false,"毫秒"],
    ["phase_post_compact_net_share","压缩后非缓存读量占比","phases",false,"比例"],
    ["phase_async_reply_n","可配时的问卷回填","phases",false,"次"],
    ["phase_async_reply_p50_ms","问卷回填间隔中位数","phases",false,"毫秒"],
    ["phase_agent_started","子代理启动事件","phases",false,"次"],
    ["phase_agent_interacted","子代理交互事件","phases",false,"次"],
    ["phase_agent_completed","子代理完成事件","phases",false,"次"],
    ["phase_agent_interrupted","子代理中断事件","phases",false,"次"],
    ["phase_agent_effort_top_share","高档位启动比例","phases",false,"比例"],
    ["phase_agent_stepdown_share","委派降档比例","phases",false,"比例"],
    ["phase_service_tier","已记录的服务档位","phases",false,"分档",["default","fast","priority","flex","standard","mixed"]],
    ["ask_question","直接提问","framing",true,"布尔"],
    ["ask_progress","询问进展","framing",true,"布尔"],
    ["ask_confirmation","简短确认","framing",true,"布尔"],
    ["ask_resume","要求承接","framing",true,"布尔"],
    ["ask_redirect","明确改向","framing",true,"布尔"],
    ["ask_extension","扩大交付范围","framing",true,"布尔"],
    ["ask_delegate","委托操作","framing",true,"布尔"],
    ["ask_decide","自主决定","framing",true,"布尔"],
    ["ask_direct_object","明确已有对象","framing",true,"布尔"],
    ["ask_deictic","依赖现场指代","framing",true,"布尔"],
    ["ask_concrete_boundary","范围限定","framing",true,"布尔"],
    ["ask_quality_emphasis","强调质量","framing",true,"布尔"],
    ["ask_condition","条件与例外","framing",true,"布尔"],
    ["ask_environment","运行现场","framing",true,"布尔"],
    ["ask_history","依赖历史记录","framing",true,"布尔"],
    ["ask_alternatives","选择或权衡","framing",true,"布尔"],
    ["ask_testable_limit","数量或期限边界","framing",true,"布尔"],
    ["ask_output_gate","先看或先确认","framing",true,"布尔"],
    ["ask_form","沟通方式","framing",true,"分档",["progress","confirmation","redirect","resume","question","delegated","mixed","other"]],
    ["ask_clause_band","语句片段数","framing",true,"分档",["one","two_three","four_seven","eight_plus"]],
    ["ask_material_dominant","主体为材料","framing",true,"布尔"],
    ["ask_checkable_goal","目标有可检查线索","framing",true,"布尔"],
    ["prior_turn_depth","对话已有回合档","history",true,"分档",["zero","one","two_three","four_seven","eight_plus"]],
    ["prior_aborted","前回合明确中止","history",true,"布尔"],
    ["prior_gap_band","距前回合结束的间隔","history",true,"分档",["lt_min","lt_quarter","lt_two_hours","longer"]],
    ["prior_context_band","此前上下文规模","history",true,"分档",["lt8k","lt32k","lt128k","large"]],
    ["prior_tool_failure","上一回合出现失败记录","history",true,"布尔"],
    ["prior_compacted","上一回合发生压缩","history",true,"布尔"],
    ["prior_delegated","上一回合有委派","history",true,"布尔"],
    ["brief_batch_band","明确批量规模","brief",true,"分档",["unmarked","few","tens","hundreds_plus"]],
    ["brief_coverage","检查覆盖要求","brief",true,"分档",["unmarked","sample","full","both"]],
    ["brief_per_item_result","逐项交付结果","brief",true,"布尔"],
    ["brief_multi_pass","多轮加工或核查","brief",true,"布尔"],
    ["brief_revise_feedback","依据反馈返修","brief",true,"布尔"],
    ["brief_watch","持续查看外部进展","brief",true,"布尔"],
    ["brief_official_check","对照官方来源核验","brief",true,"布尔"],
    ["brief_editable_output","可编辑成果","brief",true,"布尔"],
    ["recent_steps","上轮用量增量档","recent",true,"档"],
    ["recent_tools","上轮工具量档","recent",true,"档"],
    ["recent_seconds","上轮耗时档","recent",true,"档"],
    ["recent_credits","上轮标准积分档","recent",true,"档"],
    ["recent_net","上轮非缓存用量档","recent",true,"档"],
    ["recent_output","上轮生成量档","recent",true,"档"],
    ["recent_tail_input","前次末笔输入档","recent",true,"档"],
    ["recent_tail_output","前次末笔输出档","recent",true,"档"],
    ["recent_gap","继续间隔档","recent",true,"档"],
    ["recent_cache","上轮缓存命中档","recent",true,"档"],
    ["recent_steered","上轮有执行中补充","recent",true,"布尔"],
    ["recent_depth","可复用历史长度","recent",true,"回合"],
    ["recent_typical_credits","近期典型积分档","recent",true,"档"],
    ["recent_typical_steps","近期典型步数档","recent",true,"档"],
    ["recent_typical_output","近期典型生成档","recent",true,"档"],
    ["recent_change","上轮工作量变化","recent",true,"分档",["down","flat","up"]],
    ["demand_size","指令量级","demand",true,"档"],
    ["demand_clause_load","最大分句量级","demand",true,"档"],
    ["demand_directives","操作分句量级","demand",true,"档"],
    ["demand_questions","疑问分句量级","demand",true,"档"],
    ["demand_verb_groups","操作跨度","demand",true,"档"],
    ["demand_inquiry","仅有问题线索","demand",true,"布尔"],
    ["demand_continuation","明确接续执行","demand",true,"布尔"],
    ["demand_expansion","扩展范围","demand",true,"布尔"],
    ["demand_intensive","深入处理","demand",true,"布尔"],
    ["demand_limit","收窄任务","demand",true,"布尔"],
    ["demand_apply","直接动手","demand",true,"布尔"],
    ["demand_mutation","改动现有对象","demand",true,"布尔"],
    ["carry_overlap","与前一首问的文字重叠","carry",true,"分档",["none","low","medium","high"]],
    ["carry_repeat","重复同一指令","carry",true,"布尔"],
    ["carry_size_change","指令长度变化","carry",true,"分档",["shrunk","stable","grew"]],
    ["carry_prior_inquiry","前一首问仅有问题线索","carry",true,"布尔"],
    // Research v2: new columns follow the frozen 600-column prefix.
    ["process_steer_timed_turns","可定位首次追加的回合数","process_evidence",false,"次"],
    ["process_first_steer_elapsed_share_p50","首次追加时已过时间比例中位数","process_evidence",false,"比例"],
    ["process_post_steer_tool_starts","追加后新启动工具数","process_evidence",false,"次"],
    ["process_post_steer_noncache_share","追加后净用量占追加回合的比例","process_evidence",false,"比例"],
    ["process_failed_tool_followup_n","失败后有新工具启动的次数","process_evidence",false,"次"],
    ["process_failed_tool_later_success_n","失败后另有工具成功的次数","process_evidence",false,"次"],
    ["process_failed_tool_same_kind_later_n","失败后另有同类工具成功的次数","process_evidence",false,"次"],
    ["process_failure_to_next_success_p50_ms","失败至后续成功工具启动的间隔中位数","process_evidence",false,"毫秒"],
    ["process_progress_timed_turns","可计算消息间隔的回合数","process_evidence",false,"次"],
    ["process_no_progress_completed_turns","未播报进度的自然结束回合数","process_evidence",false,"次"],
    ["process_silent_gap_peak_ms","最长助手消息空档","process_evidence",false,"毫秒"],
    ["process_silent_gap_p90_ms","助手消息空档 P90","process_evidence",false,"毫秒"],
    ["process_compact_pair_n","可比较的压缩前后通知对数","process_evidence",false,"次"],
    ["process_compact_input_drop_p50_tokens","压缩前后输入降幅中位数","process_evidence",false,"Token"],
    ["process_compact_followup_cache_hit_share","压缩后首条通知缓存命中比例","process_evidence",false,"比例"],
    ["after_final_n","可检查后文的最终答复","followup_evidence",false,"次"],
    ["after_feedback_n","最终答复后可读的开场","followup_evidence",false,"次"],
    ["after_new_goal_n","最终答复后明确换题","followup_evidence",false,"次"],
    ["after_correction_only_n","答复后指出错误且未加项","followup_evidence",false,"次"],
    ["after_expansion_only_n","答复后加项且未指出错误","followup_evidence",false,"次"],
    ["after_combined_n","答复后同时纠错与加项","followup_evidence",false,"次"],
    ["after_verify_request_n","答复后要求核查","followup_evidence",false,"次"],
    ["after_correction_replied_n","纠错后再次给出最终答复","followup_evidence",false,"次"],
    ["after_correction_aborted_n","纠错后中止的回合","followup_evidence",false,"次"],
    ["after_correction_open_n","纠错后未见结束的回合","followup_evidence",false,"次"],
    ["after_correction_usage_n","纠错后用量可核的回合","followup_evidence",false,"次"],
    ["after_correction_net_tokens","纠错后可核主回合净用量","followup_evidence",false,"Token"],
    ["after_attempts","根目标尝试次数","followup_evidence",false,"次"],
    ["after_rework_count","登记返工次数","followup_evidence",false,"次"],
    ["after_revision_count","登记修订次数","followup_evidence",false,"次"],
    ["after_manual_takeover_count","任务内人工接管次数","followup_evidence",false,"次"],
    ["after_rollback_count","任务内回滚次数","followup_evidence",false,"次"],
    ["after_acceptance","根目标验收方式","followup_evidence",false,"分档",["automatic","human","both"]],
    ["after_acceptance_total","根目标约定验收项数","followup_evidence",false,"次"],
    ["after_acceptance_passed","根目标已通过验收项数","followup_evidence",false,"次"],
    ["after_validation_plan","验收计划制定阶段","followup_evidence",false,"分档",["before_execution","approved_change","retrospective"]],
    ["after_validation_independence","实际核验的独立性","followup_evidence",false,"分档",["self_check","separate_human","separate_tool","mixed"]],
    ["after_criteria_executed","实际执行的验收项数","followup_evidence",false,"次"],
    ["after_validation_coverage","约定验收项执行比例","followup_evidence",false,"比例"],
    ["after_critical_criteria_planned","计划关键验收项数","followup_evidence",false,"次"],
    ["after_critical_criteria_passed","已通过关键验收项数","followup_evidence",false,"次"],
    ["after_critical_pass_share","约定关键验收项通过率","followup_evidence",false,"比例"],
    ["after_approved_changes","已批准变更次数","followup_evidence",false,"次"],
    ["after_history_reopened_count","要求历史中的重开次数","followup_evidence",false,"次"],
    ["after_acceptance_events","历次验收事件","followup_evidence",false,"次"],
    ["after_original_accepted","原要求曾通过验收","followup_evidence",false,"布尔"],
    ["after_original_verified","原要求当前核验通过","followup_evidence",false,"布尔"],
    ["after_active_reopen","仍在重开处理","followup_evidence",false,"布尔"],
    ["after_followup_window","交付后随访窗口","followup_evidence",false,"分档",["d7","d30"]],
    ["after_followup_status","交付后随访状态","followup_evidence",false,"分档",["complete","right_censored","not_observed"]],
    ["after_followup_coverage","随访天数覆盖比例","followup_evidence",false,"比例"],
    ["after_reopened_count","完整随访重开次数","followup_evidence",false,"次"],
    ["after_partial_reopened_count","提前截止随访已见重开次数","followup_evidence",false,"次"],
    ["after_delayed_defect_count","完整随访延迟缺陷次数","followup_evidence",false,"次"],
    ["after_partial_delayed_defect_count","提前截止随访已见延迟缺陷次数","followup_evidence",false,"次"],
    ["after_delivery_source","交付信息来源","followup_evidence",false,"分档",["recorded_log","artifact_parser","human_report"]],
    ["after_first_delivery_ms","首次交付用时","followup_evidence",false,"毫秒"],
    ["after_first_acceptance","首次交付的验收结果","followup_evidence",false,"分档",["accepted","partial","failed","pending"]],
    ["after_adoption","交付物实际采用情况","followup_evidence",false,"分档",["as_is","edited","partial","unused"]],
    ["after_post_delivery_rework_ms","交付后人工返工用时","followup_evidence",false,"毫秒"],
    ["after_post_delivery_repair_count","交付后修复次数","followup_evidence",false,"次"],
    ["after_post_delivery_rollback_count","交付后撤回或回滚次数","followup_evidence",false,"次"],
    ["after_post_delivery_handoff","交付后接手方式","followup_evidence",false,"分档",["human","agent","mixed","none"]],
    ["value_billed_review","任务账单与独立验收","value_evidence",false,"分档",["zero_pass","zero_nonpass","le1_pass","le1_nonpass","le5_pass","le5_nonpass","gt5_pass","gt5_nonpass"]],
    ["value_standard_review","标准积分与独立验收","value_evidence",false,"分档",["zero_pass","zero_nonpass","le1_pass","le1_nonpass","le5_pass","le5_nonpass","gt5_pass","gt5_nonpass"]],
    ["value_retry_review","调用重试与独立验收","value_evidence",false,"分档",["plain_pass","plain_nonpass","retry_pass","retry_nonpass"]],
    ["value_correction_review","后续纠错与独立验收","value_evidence",false,"分档",["unmarked_pass","unmarked_nonpass","correction_pass","correction_nonpass"]],
    ["value_tool_failure_review","工具失败与独立验收","value_evidence",false,"分档",["clear_pass","clear_nonpass","failure_pass","failure_nonpass"]],
    ["value_retry_billed","调用重试与任务账单","value_evidence",false,"分档",["plain_zero","plain_le1","plain_le5","plain_gt5","retry_zero","retry_le1","retry_le5","retry_gt5"]],
    ["value_correction_billed","后续纠错与任务账单","value_evidence",false,"分档",["unmarked_zero","unmarked_le1","unmarked_le5","unmarked_gt5","correction_zero","correction_le1","correction_le5","correction_gt5"]],
    ["value_correction_standard","后续纠错与标准积分","value_evidence",false,"分档",["unmarked_zero","unmarked_le1","unmarked_le5","unmarked_gt5","correction_zero","correction_le1","correction_le5","correction_gt5"]],
    ["value_tool_failure_standard","工具失败与标准积分","value_evidence",false,"分档",["clear_zero","clear_le1","clear_le5","clear_gt5","failure_zero","failure_le1","failure_le5","failure_gt5"]],
    ["value_tool_followup_load","工具失败后的成功记录与净用量","value_evidence",false,"分档",["none_zero","none_le50","none_gt50","some_zero","some_le50","some_gt50","all_zero","all_le50","all_gt50"]],
    ["value_failed_retry_billed_share","重试且失败的调用费用占比","value_evidence",false,"比例"],
    ["value_failure_or_retry_billed_share","失败或重试的调用费用占比","value_evidence",false,"比例"],
    ["value_after_retry_billed_share","首次重试之后的调用费用占比","value_evidence",false,"比例"],
    ["value_goal_usd","美元净支出、目标重试与验收","value_evidence",false,"分档",["model_once_accepted_zero","model_once_accepted_le5","model_once_accepted_gt5","model_once_other_zero","model_once_other_le5","model_once_other_gt5","model_retry_accepted_zero","model_retry_accepted_le5","model_retry_accepted_gt5","model_retry_other_zero","model_retry_other_le5","model_retry_other_gt5","full_once_accepted_zero","full_once_accepted_le5","full_once_accepted_gt5","full_once_other_zero","full_once_other_le5","full_once_other_gt5","full_retry_accepted_zero","full_retry_accepted_le5","full_retry_accepted_gt5","full_retry_other_zero","full_retry_other_le5","full_retry_other_gt5"]],
    ["value_goal_cny","人民币元净支出、目标重试与验收","value_evidence",false,"分档",["model_once_accepted_zero","model_once_accepted_le5","model_once_accepted_gt5","model_once_other_zero","model_once_other_le5","model_once_other_gt5","model_retry_accepted_zero","model_retry_accepted_le5","model_retry_accepted_gt5","model_retry_other_zero","model_retry_other_le5","model_retry_other_gt5","full_once_accepted_zero","full_once_accepted_le5","full_once_accepted_gt5","full_once_other_zero","full_once_other_le5","full_once_other_gt5","full_retry_accepted_zero","full_retry_accepted_le5","full_retry_accepted_gt5","full_retry_other_zero","full_retry_other_le5","full_retry_other_gt5"]],
    ["value_goal_eur","欧元净支出、目标重试与验收","value_evidence",false,"分档",["model_once_accepted_zero","model_once_accepted_le5","model_once_accepted_gt5","model_once_other_zero","model_once_other_le5","model_once_other_gt5","model_retry_accepted_zero","model_retry_accepted_le5","model_retry_accepted_gt5","model_retry_other_zero","model_retry_other_le5","model_retry_other_gt5","full_once_accepted_zero","full_once_accepted_le5","full_once_accepted_gt5","full_once_other_zero","full_once_other_le5","full_once_other_gt5","full_retry_accepted_zero","full_retry_accepted_le5","full_retry_accepted_gt5","full_retry_other_zero","full_retry_other_le5","full_retry_other_gt5"]],
    ["value_goal_assessment","目标重试与评定依据","value_evidence",false,"分档",["once_independent_pass","once_independent_nonpass","once_reported_pass","once_reported_nonpass","once_unrated","retry_independent_pass","retry_independent_nonpass","retry_reported_pass","retry_reported_nonpass","retry_unrated"]],
    ["value_goal_followup","已验收目标重试与随访事件","value_evidence",false,"分档",["d7_once_neither","d7_once_reopen","d7_once_defect","d7_once_both","d7_retry_neither","d7_retry_reopen","d7_retry_defect","d7_retry_both","d30_once_neither","d30_once_reopen","d30_once_defect","d30_once_both","d30_retry_neither","d30_retry_reopen","d30_retry_defect","d30_retry_both"]],
    ["task_kind_declared","记录方声明的任务类型","task_kind",false,"分档",["feature","bugfix","refactor","test","docs","tooling","writing_draft","writing_edit","translation","research_search","research_synthesis","fact_check","data_cleaning","data_analysis","data_visualization","visual_design","media_editing","product_design","office_document","office_workflow","content_operation","support_case","project_planning","learning_material","learning_support","other_work"]],
    ["task_kind_text","首问识别的工作类型","task_kind",true,"分档",["feature","bugfix","refactor","test","docs","tooling","writing_draft","writing_edit","translation","research_search","research_synthesis","fact_check","data_cleaning","data_analysis","data_visualization","visual_design","media_editing","product_design","office_document","office_workflow","content_operation","support_case","project_planning","learning_material","learning_support","mixed"]],
    ["task_kind_count","首问工作类型数","task_kind",true,"次"],
    ["task_topic_count","首问涉及主题数","task_kind",true,"次"],
    ["task_kind_feature","工作类型·功能开发","task_kind",true,"布尔"],
    ["task_kind_bugfix","工作类型·问题修复","task_kind",true,"布尔"],
    ["task_kind_refactor","工作类型·代码重构","task_kind",true,"布尔"],
    ["task_kind_test","工作类型·测试编写","task_kind",true,"布尔"],
    ["task_kind_docs","工作类型·技术文档","task_kind",true,"布尔"],
    ["task_kind_tooling","工作类型·工具配置","task_kind",true,"布尔"],
    ["task_kind_writing_draft","工作类型·文章起草","task_kind",true,"布尔"],
    ["task_kind_writing_edit","工作类型·文字编辑","task_kind",true,"布尔"],
    ["task_kind_translation","工作类型·翻译与本地化","task_kind",true,"布尔"],
    ["task_kind_research_search","工作类型·资料检索","task_kind",true,"布尔"],
    ["task_kind_research_synthesis","工作类型·研究综合","task_kind",true,"布尔"],
    ["task_kind_fact_check","工作类型·事实与来源核对","task_kind",true,"布尔"],
    ["task_kind_data_cleaning","工作类型·数据清理","task_kind",true,"布尔"],
    ["task_kind_data_analysis","工作类型·数据分析","task_kind",true,"布尔"],
    ["task_kind_data_visualization","工作类型·数据可视化","task_kind",true,"布尔"],
    ["task_kind_visual_design","工作类型·视觉设计","task_kind",true,"布尔"],
    ["task_kind_media_editing","工作类型·音视频编辑","task_kind",true,"布尔"],
    ["task_kind_product_design","工作类型·产品与交互设计","task_kind",true,"布尔"],
    ["task_kind_office_document","工作类型·办公文档","task_kind",true,"布尔"],
    ["task_kind_office_workflow","工作类型·办公流程","task_kind",true,"布尔"],
    ["task_kind_content_operation","工作类型·内容运营","task_kind",true,"布尔"],
    ["task_kind_support_case","工作类型·支持与事务处理","task_kind",true,"布尔"],
    ["task_kind_project_planning","工作类型·项目与活动规划","task_kind",true,"布尔"],
    ["task_kind_learning_material","工作类型·教学材料","task_kind",true,"布尔"],
    ["task_kind_learning_support","工作类型·学习辅导","task_kind",true,"布尔"],
    ["task_goal_debug","操作目标·调试与排障","task_kind",true,"布尔"],
    ["task_goal_test_run","操作目标·运行测试与复测","task_kind",true,"布尔"],
    ["task_goal_code_review","操作目标·审查代码","task_kind",true,"布尔"],
    ["task_goal_deploy","操作目标·部署与上线","task_kind",true,"布尔"],
    ["task_goal_optimize","操作目标·性能与资源优化","task_kind",true,"布尔"],
    ["task_goal_migrate","操作目标·迁移与兼容适配","task_kind",true,"布尔"],
    ["task_goal_train","操作目标·模型训练与微调","task_kind",true,"布尔"],
    ["task_topic_data_processing","涉及主题·数据处理","task_kind",true,"布尔"],
    ["task_topic_frontend","涉及主题·前端与界面","task_kind",true,"布尔"],
    ["task_topic_backend","涉及主题·后端与接口","task_kind",true,"布尔"],
    ["task_topic_database","涉及主题·数据库与查询","task_kind",true,"布尔"],
    ["task_topic_concurrency","涉及主题·并发与异步","task_kind",true,"布尔"],
    ["task_topic_verification","涉及主题·测试与验证","task_kind",true,"布尔"],
    ["task_topic_security","涉及主题·安全与隐私","task_kind",true,"布尔"],
    ["task_topic_network","涉及主题·网络与连接","task_kind",true,"布尔"],
    ["task_topic_cloud","涉及主题·云服务与基础设施","task_kind",true,"布尔"],
    ["task_topic_ml","涉及主题·机器学习与模型","task_kind",true,"布尔"],
    ["task_topic_mobile","涉及主题·移动端与设备","task_kind",true,"布尔"],
    ["task_topic_filesystem","涉及主题·文件与存储","task_kind",true,"布尔"],
    ["task_topic_automation","涉及主题·自动化与工作流","task_kind",true,"布尔"],
    ["task_topic_performance","涉及主题·性能与资源成本","task_kind",true,"布尔"],
    ["task_topic_citations","涉及主题·文献与来源","task_kind",true,"布尔"],
    ["task_topic_multimedia","涉及主题·图像与音视频","task_kind",true,"布尔"],
    ["logic_user_snippets","用户消息中的代码段数","code_logic",false,"次"],
    ["logic_user_functions","用户消息中的函数定义数","code_logic",false,"次"],
    ["logic_assistant_snippets","助手消息中的代码段数","code_logic",false,"次"],
    ["logic_assistant_functions","助手消息中的函数定义数","code_logic",false,"次"],
    ["logic_sample_snippets","单独提供的代码样本中的代码段数","code_logic",false,"次"],
    ["logic_sample_functions","单独提供的代码样本中的函数定义数","code_logic",false,"次"],
    ["logic_edit_snippets","工具确认写入的片段中的代码段数","code_logic",false,"次"],
    ["logic_edit_functions","工具确认写入的片段中的函数定义数","code_logic",false,"次"],
    ["logic_language","代码语言","code_logic",false,"分档",["python","javascript","typescript","java","go","rust","c","cpp","csharp","php","ruby","other","mixed"]],
    ["logic_scan_limited","代码采集受限","code_logic",false,"布尔"],
    ["logic_python_parsed_n","Python 语法树片段数","code_logic",false,"次"],
    ["logic_js_lexed_n","JS/TS 词法片段数","code_logic",false,"次"],
    ["logic_skipped_n","未能分析的代码段数","code_logic",false,"次"],
    ["logic_parse_coverage","代码结构分析覆盖率","code_logic",false,"比例"],
    ["logic_function_n","函数定义数","code_logic",false,"次"],
    ["logic_async_function_n","异步函数定义数","code_logic",false,"次"],
    ["logic_parameter_n","形式参数总数","code_logic",false,"次"],
    ["logic_parameter_peak","单函数参数数峰值","code_logic",false,"次"],
    ["logic_nested_function_n","嵌套函数定义数","code_logic",false,"次"],
    ["logic_branch_n","条件分支数","code_logic",false,"次"],
    ["logic_loop_n","循环结构数","code_logic",false,"次"],
    ["logic_call_n","显式调用数","code_logic",false,"次"],
    ["logic_exception_handler_n","异常捕获数","code_logic",false,"次"],
    ["logic_raise_n","显式抛出数","code_logic",false,"次"],
    ["logic_direct_recursion_n","疑似直接递归函数数","code_logic",false,"次"],
    ["logic_await_n","显式等待数","code_logic",false,"次"],
    ["logic_function_depth_peak","函数最大嵌套层数","code_logic",false,"次"],
    ["logic_control_depth_peak","控制结构最大嵌套层数","code_logic",false,"次"],
    ["logic_class_n","类定义数","code_logic",false,"次"],
    ["logic_yield_n","生成器产出点数","code_logic",false,"次"],
    ["logic_return_n","显式返回数","code_logic",false,"次"],
    ["code_api_snippets","可检查公开调用的代码片段数","code_apis",false,"次"],
    ["code_api_calls","可识别的公开调用数","code_apis",false,"次"],
    ["code_api_distinct","不同公开函数数","code_apis",false,"次"],
    ["code_api_user_calls","用户消息中的公开调用数","code_apis",false,"次"],
    ["code_api_assistant_calls","助手消息中的公开调用数","code_apis",false,"次"],
    ["code_api_sample_calls","显式代码样本中的公开调用数","code_apis",false,"次"],
    ["code_api_edit_calls","已观测编辑中的公开调用数","code_apis",false,"次"],
    ["code_api_database_calls","数据库类公开调用数","code_apis",false,"次"],
    ["code_api_database_top","数据库类最常见的公开函数","code_apis",false,"分档",["sqlite3.connect","sqlite3.Connection.execute","sqlite3.Connection.executemany","psycopg.connect","psycopg2.connect","asyncpg.connect","mysql.connector.connect","pymysql.connect","duckdb.connect","duckdb.sql","sqlalchemy.create_engine","sqlalchemy.select","sqlalchemy.insert","sqlalchemy.update","sqlalchemy.delete","sqlalchemy.text","pymongo.MongoClient","redis.Redis"]],
    ["code_api_io_calls","文件读写与路径类公开调用数","code_apis",false,"次"],
    ["code_api_io_top","文件读写与路径类最常见的公开函数","code_apis",false,"分档",["open","io.open","os.open","os.read","os.write","os.listdir","os.scandir","os.walk","os.makedirs","os.path.join","os.path.exists","pathlib.Path","pathlib.Path.open","pathlib.Path.read_text","pathlib.Path.read_bytes","pathlib.Path.write_text","pathlib.Path.write_bytes","pathlib.Path.exists","pathlib.Path.glob","pathlib.Path.mkdir","shutil.copy","shutil.copyfile","FileReader","Blob"]],
    ["code_api_request_calls","网络请求类公开调用数","code_apis",false,"次"],
    ["code_api_request_top","网络请求类最常见的公开函数","code_apis",false,"分档",["urllib.request.urlopen","urllib.request.Request","urllib.request.urlretrieve","requests.get","requests.post","requests.put","requests.delete","requests.patch","requests.head","requests.request","requests.Session","httpx.get","httpx.post","httpx.request","httpx.AsyncClient","aiohttp.ClientSession","http.client.HTTPConnection","fetch","XMLHttpRequest","WebSocket","EventSource"]],
    ["code_api_concurrency_calls","异步与并发类公开调用数","code_apis",false,"次"],
    ["code_api_concurrency_top","异步与并发类最常见的公开函数","code_apis",false,"分档",["asyncio.gather","asyncio.create_task","asyncio.sleep","asyncio.wait_for","asyncio.wait","asyncio.as_completed","asyncio.to_thread","asyncio.run","asyncio.TaskGroup","concurrent.futures.ThreadPoolExecutor","concurrent.futures.ProcessPoolExecutor","threading.Thread","threading.Lock","multiprocessing.Pool","Promise.all","Promise.allSettled","Promise.race","Promise.any","Promise.resolve","Promise.reject","setTimeout","setInterval","queueMicrotask","Worker"]],
    ["code_api_regex_calls","正则表达式类公开调用数","code_apis",false,"次"],
    ["code_api_regex_top","正则表达式类最常见的公开函数","code_apis",false,"分档",["re.compile","re.match","re.fullmatch","re.search","re.findall","re.finditer","re.split","re.sub","re.subn","re.escape","regex.compile","regex.match","regex.fullmatch","regex.search","regex.findall","regex.finditer","regex.split","regex.sub","RegExp"]],
    ["code_api_conversion_calls","解析、编码与类型转换类公开调用数","code_apis",false,"次"],
    ["code_api_conversion_top","解析、编码与类型转换类最常见的公开函数","code_apis",false,"分档",["json.loads","json.dumps","json.load","json.dump","csv.reader","csv.writer","csv.DictReader","csv.DictWriter","base64.b64decode","base64.b64encode","int","float","str","bytes","bool","JSON.parse","JSON.stringify","Number","String","parseInt","parseFloat","TextEncoder","TextDecoder"]],
    ["code_api_structure_calls","数据结构类公开调用数","code_apis",false,"次"],
    ["code_api_structure_top","数据结构类最常见的公开函数","code_apis",false,"分档",["collections.Counter","collections.defaultdict","collections.deque","collections.OrderedDict","heapq.heappush","heapq.heappop","heapq.heapify","bisect.bisect_left","bisect.insort","list","dict","set","tuple","frozenset","Map","Set","WeakMap","WeakSet","Array.from","Array.of","Object.keys","Object.entries","Object.fromEntries","Object.values"]],
    ["code_api_retry_calls","重试策略类公开调用数","code_apis",false,"次"],
    ["code_api_retry_top","重试策略类最常见的公开函数","code_apis",false,"分档",["tenacity.retry","tenacity.Retrying","tenacity.AsyncRetrying","tenacity.stop_after_attempt","tenacity.stop_after_delay","tenacity.wait_fixed","tenacity.wait_random","tenacity.wait_random_exponential","tenacity.wait_exponential","tenacity.retry_if_exception_type","backoff.on_exception","backoff.on_predicate","backoff.expo","urllib3.util.Retry","urllib3.util.retry.Retry"]],
    ["code_api_iteration_calls","遍历与聚合类公开调用数","code_apis",false,"次"],
    ["code_api_iteration_top","遍历与聚合类最常见的公开函数","code_apis",false,"分档",["len","range","sum","min","max","sorted","zip","enumerate","map","filter","any","all","next","iter","reversed","functools.reduce","itertools.chain","itertools.product","itertools.combinations","Math.min","Math.max","Math.round"]],
    // END task-features/1.3
  ];
  const models = Object.freeze([
    'gpt', 'claude', 'gemini', 'deepseek', 'grok', 'glm', 'kimi', 'qwen',
    'mimo', 'minimax', 'doubao', 'hunyuan', 'llama', 'mistral', 'mixed', 'unknown',
  ]);
  const changes = new Set(['call_input_net_change_tokens', 'call_input_last_change_tokens',
    'call_output_last_change_tokens']);
  const counts = [0, 1, 3, 8, 20, 50, 100, 500];
  const prices = [0, 0.01, 0.1, 0.5, 1, 5, 20, 100, 500];
  const limits = {
    '次': counts, '种': [0, 1, 2, 3, 5, 10], '个': counts, '回合': [0, 1, 2, 3],
    '档': [0, 1, 2, 4, 6, 8, 10, 14, 20], '比例': [0, .01, .1, .25, .5, .75, .9, .99, 1],
    '倍': [0, .1, .5, 1, 2, 5, 10, 50], '美元': prices, '标准积分': prices,
    '积分/分': prices, '积分/百万 Token': prices, '次/分钟': [0, 1, 5, 10, 30, 60, 120, 500],
    '毫秒': [0, 100, 500, 1000, 5000, 30000, 60000, 300000, 1800000, 3600000],
    'Token': [0, 100, 1000, 5000, 20000, 100000, 500000, 1000000, 5000000, 20000000],
    'Token/秒': [0, 1, 5, 10, 30, 60, 100, 200, 500],
    'Token/分钟': [0, 100, 1000, 5000, 20000, 100000, 500000],
  };
  function describe([key, label, section, atRequest, unit, domain]) {
    const field = { key, label, section, atRequest, unit };
    if (key === 'model_label') return { ...field, kind: 'model', bins: models };
    if (domain) return { ...field, kind: 'enum', bins: domain };
    if (unit === '布尔') return { ...field, kind: 'boolean', bins: ['否', '是'] };
    if (key === 'rating') return { ...field, kind: 'rating', bins: ['1', '2', '3', '4', '5'] };
    const signed = changes.has(key);
    const cuts = Object.freeze(signed ? [-100000, -10000, -1000, -1, 0, 1000, 10000, 100000] : limits[unit]);
    const value = n => unit === '比例' ? Math.round(n * 100) + '%' : String(n);
    const bins = cuts.map((cut, i) => {
      if (cut === 0) return value(0);
      if (i === 0) return '≤' + value(cut);
      return '(' + value(cuts[i - 1]) + ', ' + value(cut) + ']';
    });
    bins.push('>' + value(cuts.at(-1)));
    return { ...field, kind: 'number', bins, cuts, signed };
  }
  const fields = Object.freeze(source.map(row => {
    const field = describe(row);
    Object.freeze(field.bins);
    return Object.freeze(field);
  }));
  const dimensions = ['category', 'difficulty', 'model'].map(name => ({
    name, index: fields.findIndex(f => f.key === (name === 'model' ? 'model_label' : name)),
  }));
  const baseLimit = 262144;
  const limit = 8 * 1024 * 1024;
  const maxBriefs = Number.MAX_SAFE_INTEGER;
  const roles = new Set(['initial', 'addition', 'revision', 'verification', 'new_goal']);
  const actions = new Set(['create', 'revise', 'extract', 'summarize', 'translate', 'search', 'explain',
    'analyze', 'calculate', 'diagnose', 'fix', 'compare', 'test', 'execute', 'review', 'plan',
    'optimize', 'convert', 'classify', 'merge', 'recommend', 'other']);
  function validUnit(unit) {
    return Array.isArray(unit) && unit.length === 3 && roles.has(unit[0]) && actions.has(unit[1]) &&
      validBrief(unit[2], true);
  }
  const byteSize = data => new TextEncoder().encode(JSON.stringify(data)).byteLength;
  function record(value, keys) {
    return value !== null && typeof value === 'object' && !Array.isArray(value) &&
      Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value, k));
  }
  function count(n) {
    return Number.isSafeInteger(n) && n >= 0 && n % 5 === 0 && !Object.is(n, -0);
  }
  const goalCurrencies = new Set(['value_goal_usd', 'value_goal_cny', 'value_goal_eur']);
  // Append only. A pair identifies two existing columns, never an arbitrary join.
  const pairs = Object.freeze([
    ['value_billed_review', 'after_adoption'],
    ['value_standard_review', 'after_first_acceptance'],
    ['value_goal_usd', 'value_goal_assessment'],
    ['value_goal_cny', 'value_goal_assessment'],
    ['value_goal_eur', 'value_goal_assessment'],
    ['value_goal_assessment', 'value_goal_followup'],
    ['after_first_acceptance', 'after_adoption'],
    ['after_first_acceptance', 'after_manual_takeover_count'],
    ['after_adoption', 'after_post_delivery_rollback_count'],
    ['after_adoption', 'after_delayed_defect_count'],
    ['value_tool_failure_review', 'after_adoption'],
    ['value_correction_standard', 'turns_user_led'],
    ['value_tool_failure_standard', 'process_failed_tool_same_kind_later_n'],
    ['value_tool_followup_load', 'after_correction_only_n'],
    ['task_kind_text', 'value_correction_standard'],
    ['after_correction_only_n', 'turns_user_led'],
  ].map(names => Object.freeze(names.map(key => {
    const index = fields.findIndex(field => field.key === key);
    if (index < 0) throw new Error('Unknown research column');
    return index;
  }))));

  function compatible(pair, x, y) {
    const [a, b] = pairs[pair];
    const right = fields[b].bins[y];
    if (fields[b].key === 'value_goal_assessment') {
      const [, attempt, outcome] = fields[a].bins[x].split('_');
      return right.startsWith(attempt + '_') && (outcome === 'accepted') === right.endsWith('_pass');
    }
    if (fields[b].key === 'value_goal_followup') {
      const assessment = fields[a].bins[x];
      return assessment.endsWith('_pass') && assessment.split('_')[0] === right.split('_')[1];
    }
    return true;
  }
  const maxCells = pairs.reduce((n, [a, b]) => n + fields[a].bins.length * fields[b].bins.length, 0);
  function validLinks({ links, columns, tasks }) {
    if (!Array.isArray(links) || !links.length || links.length > maxCells) return false;
    let previous = -1, position = -1, left, right;
    let assessments, required = 0;
    for (const cell of links) {
      if (!Array.isArray(cell) || cell.length !== 4) return false;
      const [pair, x, y, n] = cell;
      if (!cell.every(v => Number.isSafeInteger(v) && v >= 0 && !Object.is(v, -0)) ||
          pair >= pairs.length || pair < previous || !count(n) || !n) return false;
      // The sum of the rounded cells along either axis cannot exceed the
      // corresponding rounded marginal. Missing observations stay missing.
      if (pair !== previous) {
        if (required) return false;
        previous = pair;
        position = -1;
        const [a, b] = pairs[pair];
        left = columns[a].slice();
        // Published marginals are lower bounds. There can be at most four
        // additional tasks, so some intersections must survive rounding.
        for (const m of columns[a]) for (const n of columns[b]) {
          if (m - (tasks - n) >= 9) required++;
        }
        // USD, CNY and EUR tasks are disjoint and share one verdict budget.
        if (goalCurrencies.has(fields[a].key)) {
          assessments ??= columns[b].slice();
          right = assessments;
        } else right = columns[b].slice();
      }
      if (x >= left.length || y >= right.length || x * right.length + y <= position) return false;
      position = x * right.length + y;
      const [a, b] = pairs[pair];
      const lowerBound = columns[a][x] - (tasks - columns[b][y]) - 4;
      if (n < lowerBound - 4) return false;
      if (lowerBound >= 5) required--;
      left[x] -= n;
      right[y] -= n;
      if (left[x] < 0 || right[y] < 0 || !compatible(pair, x, y)) return false;
    }
    return required === 0;
  }
  function validGroup(group, width, basis) {
    const keys = ['category', 'difficulty', 'model', 'tasks', 'columns'];
    const linked = width === fields.length && group != null && Object.hasOwn(group, 'links');
    if (linked) keys.push('links');
    if (!record(group, keys)) return false;
    const { tasks, columns } = group;
    if (!count(tasks) || tasks < 10 || !Array.isArray(columns) || columns.length !== width) return false;
    let settled = 0;
    let seen = false;
    for (let i = 0; i < width; i++) {
      const column = columns[i];
      if (!Array.isArray(column)) return false;
      if (!column.length) continue;
      if (column.length !== fields[i].bins.length) return false;
      let sum = 0;
      for (const n of column) {
        if (!count(n)) return false;
        sum += n;
      }
      if (!sum || sum > tasks) return false;
      const key = fields[i].key;
      if (key.startsWith('value_goal_') && basis !== 'settlement') return false;
      // Each root has a single currency. Rounded visible counts are lower bounds.
      if (goalCurrencies.has(key)) settled += sum;
      if (settled > tasks) return false;
      seen = true;
    }
    for (const { name, index } of dimensions) {
      if (group[name] === 'pooled') continue;
      const bin = fields[index].bins.indexOf(group[name]);
      if (bin === -1 || columns[index][bin] !== tasks) return false;
    }
    return seen && (!linked || validLinks(group));
  }
  // A residual group cannot also contain a separately published exact
  // combination. Only reject intersections forced by the rounded marginals:
  // each displayed bin is a lower bound, and at most four tasks were hidden.
  function overlapsExact(group, exact) {
    let matches = group.tasks;
    let pooled = 0;
    for (const { name, index } of dimensions) {
      if (group[name] === exact[name]) continue;
      if (group[name] !== 'pooled') return false;
      const bin = fields[index].bins.indexOf(exact[name]);
      matches -= group.tasks - (group.columns[index][bin] ?? 0);
      if (matches <= 0) return false;
      pooled++;
    }
    return pooled > 0 && matches > (pooled - 1) * 4;
  }
  // Session summaries and independently defined tasks must never share a denominator.
  const bases = new Set(['features', 'tasks', 'tasks-2026', 'sessions', 'sessions-2026', 'settlement']);
  // Pass wireBytes only after verifying the compact UTF-8 body byte for byte.
  function valid(data, wireBytes) {
    const withBriefs = data?.version === 2 && Object.hasOwn(data, 'briefs');
    const properties = ['version', 'basis', 'groups'];
    if (withBriefs) properties.push('briefs');
    if (!record(data, properties) || ![1, version].includes(data.version) ||
        (data.version === 1 && data.basis === 'settlement') ||
        !bases.has(data.basis) || !Array.isArray(data.groups) ||
        data.groups.length < 1) return false;
    // Even an empty column takes three bytes including its separator.
    const width = data.version === 1 ? baseCount : fields.length;
    if (data.groups.length * width * 3 > baseLimit) return false;
    let total = 0;
    const keys = new Set();
    for (const group of data.groups) {
      if (!validGroup(group, width, data.basis)) return false;
      const key = [group.category, group.difficulty, group.model].join('/');
      total += group.tasks;
      if (keys.has(key) || !Number.isSafeInteger(total)) return false;
      keys.add(key);
    }
    for (const exact of data.groups) {
      if (dimensions.some(({ name }) => exact[name] === 'pooled')) continue;
      if (data.groups.some(group => overlapsExact(group, exact))) return false;
    }
    if (!withBriefs) return byteSize(data) <= baseLimit;
    const { briefs, groups, basis } = data;
    if (!Array.isArray(briefs) || !briefs.length || briefs.length > maxBriefs ||
        byteSize({ version: data.version, basis, groups }) > baseLimit) return false;
    // Count records, not distinct prose. The published group size is rounded
    // down by at most four. Never count a work unit as another billed task.
    const remaining = groups.map(group => group.tasks);
    let lastText, extra = 0;
    for (const brief of briefs) {
      const detailed = brief != null && Object.hasOwn(brief, 'units');
      if (!record(brief, detailed ? ['group', 'text', 'units'] : ['group', 'text'])) return false;
      const { group, text, units } = brief;
      if (!Number.isInteger(group) || Object.is(group, -0) || group < 0 || group >= groups.length ||
          --remaining[group] < -4 || typeof text !== 'string' || (text !== lastText && !validBrief(text))) return false;
      if (remaining[group] < 0) extra++;
      if (detailed && (!Array.isArray(units) || !units.length || units.length > 64 || !units.every(validUnit))) return false;
      lastText = text;
    }
    if (total + extra > maxBriefs) return false;
    return wireBytes === undefined ? byteSize(data) <= limit :
      Number.isSafeInteger(wireBytes) && wireBytes > 0 && wireBytes <= limit;
  }
  return Object.freeze({ fields, pairs, models, baseLimit, limit, validUnit, valid, version, baseCount, byteSize, maxBriefs, validBrief });
})();
