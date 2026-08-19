def mae(actual, predicted):
    return sum(abs(a - p) for a, p in zip(actual, predicted)) / max(len(actual), 1)
