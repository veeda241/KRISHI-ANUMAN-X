from .objective import score
from .constraints import is_feasible


def rank(results: list) -> list:
    feasible = [r for r in results if is_feasible(r)]
    return sorted(feasible, key=score, reverse=True)
