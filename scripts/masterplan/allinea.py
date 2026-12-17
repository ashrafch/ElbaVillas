"""Align an AI retouch to the Blender frame it came from.

    python allinea.py <src> <dst> <out> [--affine]

Finds the similarity (or affine) transform that puts <src> on <dst> with SIFT
matches and RANSAC, prints it with the inlier count, and writes <src> warped
onto the canvas of <dst> as <out>. Blender keeps the camera; the AI only knows
the picture, so the retouch has to be put back on the Blender framing before
the facade bands, the room outlines and the hero handoff can trust it.
"""
import sys

import cv2
import numpy as np


def gray(image, width=1400):
    scale = width / image.shape[1]
    small = cv2.resize(image, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    return cv2.createCLAHE(2.0, (8, 8)).apply(lab), scale


def main():
    src_path, dst_path, out_path = sys.argv[1:4]
    affine = "--affine" in sys.argv
    src = cv2.imread(src_path, cv2.IMREAD_COLOR)
    dst = cv2.imread(dst_path, cv2.IMREAD_COLOR)
    a, sa = gray(src)
    b, sb = gray(dst)
    sift = cv2.SIFT_create(6000)
    ka, da = sift.detectAndCompute(a, None)
    kb, db = sift.detectAndCompute(b, None)
    pairs = cv2.BFMatcher().knnMatch(da, db, k=2)
    good = [m for m, n in pairs if m.distance < .78 * n.distance]
    pa = np.float32([ka[m.queryIdx].pt for m in good]) / sa
    pb = np.float32([kb[m.trainIdx].pt for m in good]) / sb
    fit = cv2.estimateAffine2D if affine else cv2.estimateAffinePartial2D
    matrix, inliers = fit(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=4.0, maxIters=20000, confidence=.999)
    count = int(inliers.sum()) if inliers is not None else 0
    scale = float(np.sqrt(abs(np.linalg.det(matrix[:, :2]))))
    error = np.linalg.norm((pa[inliers.ravel() == 1] @ matrix[:, :2].T + matrix[:, 2]) - pb[inliers.ravel() == 1], axis=1)
    print(f"matches {len(good)} inliers {count} scale {scale:.4f} tx {matrix[0, 2]:.1f} ty {matrix[1, 2]:.1f} "
          f"err {np.median(error):.2f}px")
    warped = cv2.warpAffine(src, matrix, (dst.shape[1], dst.shape[0]), flags=cv2.INTER_LANCZOS4,
                            borderMode=cv2.BORDER_REPLICATE)
    cv2.imwrite(out_path, warped)
    np.savetxt(out_path + ".txt", matrix)


if __name__ == "__main__":
    main()
