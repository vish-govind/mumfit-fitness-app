"""Add the analytics/ directory to sys.path so ``import app`` resolves correctly
regardless of how pytest is invoked (from repo root or from within analytics/)."""

import sys
import os

# Ensure "analytics/" is importable as "app" (matching the module layout)
_analytics_dir = os.path.join(os.path.dirname(__file__), "..")
if _analytics_dir not in sys.path:
    sys.path.insert(0, os.path.abspath(_analytics_dir))
