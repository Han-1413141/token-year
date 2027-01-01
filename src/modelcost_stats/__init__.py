"""ModelCost 任务分析，只处理离线记录。"""

__version__ = "0.5.0"

def extract_task(raw, catalog=None):
    """返回一条经过白名单校验的脱敏任务特征。"""
    from .extractor import extract_task as extract
    return extract(raw, catalog)


def feature_dictionary():
    """返回字段定义、统计用途、来源和可用时间。"""
    from .extractor import dictionary
    return dictionary()
