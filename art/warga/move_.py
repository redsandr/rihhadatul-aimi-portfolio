"""The walk he approved, copied from art/sebas/move.py without its canvas."""
CYC = [(33, 3, 16), (21, 17, 0), (3, 8, 0), (-15, 3, -3), (-31, 8, -26), (-17, 44, -38), (12, 56, -8), (35, 28, 10)]
def pose_at(i):
    p = [CYC[(int(i) + j) % 8] for j in (-1, 0, 1, 2)]; t = i % 1
    return tuple(.5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * t + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * t * t + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * t ** 3) for q in (0, 1, 2))
