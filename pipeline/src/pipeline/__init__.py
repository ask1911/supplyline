"""Supplyline data pipeline: load → features → train → export."""


def main() -> None:
    from pipeline import export, features, load, train

    for step in (load, features, train, export):
        print(f"\n=== {step.__name__.split('.')[-1]} ===")
        step.main()
