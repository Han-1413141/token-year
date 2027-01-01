"""Derive evidence on the local device, keeping task-features/1.3 stable.

The initial request may inform task classification. Keep observed code,
execution events and outcomes out of prospective model selection.
"""
from functools import cache
import math

from . import code_apis, code_logic, followup_evidence, process_evidence, task_kind, value_evidence
from .extractor import dictionary, extract_task


MODULES = (
    ("process_evidence", process_evidence),
    ("followup_evidence", followup_evidence),
    ("value_evidence", value_evidence),
    ("task_kind", task_kind),
    ("code_logic", code_logic),
    ("code_apis", code_apis),
)
VERSION = "modelcost-research/2"


@cache
def _catalogue():
    base = dictionary()["fields"]
    additions = {}
    for section, module in MODULES:
        for name, (label, unit, definition, purpose, domain) in module.FIELDS.items():
            if name in base or name in additions:
                raise ValueError("duplicate evidence field")
            additions[name] = dict(label=label, unit=unit, definition=definition,
                                   use=purpose, domain=list(domain) if domain else None,
                                   at_request=name in task_kind.AT_REQUEST, section=section)
    return base, additions


def research_dictionary():
    """Describe the stable 600-column prefix and the evidence extension."""
    from copy import deepcopy
    base, extra = _catalogue()
    return {"version": VERSION, "base": "task-features/1.3",
            "fields": deepcopy({**base, **extra})}


def extend_features(raw, base):
    """Attach derived fields to a validated base row. Preserve missing data."""
    original, extra = _catalogue()
    if base.keys() != original.keys():
        raise ValueError("invalid base features")
    row = base.copy()
    for _, module in MODULES:
        values = module.extract(raw, row)
        if values.keys() - module.FIELDS.keys():
            raise ValueError("unexpected evidence")
        for key in module.FIELDS:
            value = values.get(key)
            unit, domain = extra[key]["unit"], extra[key]["domain"]
            if value is None:
                pass
            elif unit == "布尔":
                if type(value) is not bool:
                    raise ValueError("invalid evidence flag")
            elif domain:
                if type(value) is not str or value not in domain:
                    raise ValueError("unknown evidence label")
            elif (type(value) not in (float, int) or not math.isfinite(value)
                  or value < 0 or (unit == "比例" and value > 1)):
                raise ValueError("invalid evidence measurement")
            row[key] = value
    return row


def extract_research_task(raw, catalog=None):
    """Local per-task measures. Contributions must aggregate these first."""
    return extend_features(raw, extract_task(raw, catalog))
