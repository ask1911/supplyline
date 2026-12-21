import unittest

from pipeline.interchange import interchangeable


def drug(brand, form="TABLET", route="ORAL", strength="1MG", raw="X", injectable=False):
    return dict(molecule="X", brand=brand, form=form, route=route, strength=strength, ingredients_raw=raw, injectable=injectable)


class Interchange(unittest.TestCase):
    def no(self, a, b):
        self.assertFalse(interchangeable(a, b))
        self.assertFalse(interchangeable(b, a))

    def yes(self, a, b):
        self.assertTrue(interchangeable(a, b))
        self.assertTrue(interchangeable(b, a))

    def test_fast_and_depot_haloperidol(self):
        self.no(drug("HALOPERIDOL INJ", "LIQUID", "INTRAMUSCULAR", "5MG/ML", "HALOPERIDOL", True),
                drug("HALOPERIDOL DEC", "LIQUID", "INTRAMUSCULAR", "100MG/ML", "HALOPERIDOL (HALOPERIDOL DECANOATE)", True))

    def test_opioid_syrup_and_slow_release_capsule(self):
        self.no(drug("HYDROMORPHONE SIROP", "SYRUP"), drug("HYDROMORPH CONTIN", "CAPSULE (SUSTAINED-RELEASE)", strength="30MG"))

    def test_regular_and_extended_tablet(self):
        self.no(drug("LEVOCARB"), drug("LEVOCARB CR", "TABLET (EXTENDED-RELEASE)"))

    def test_code_only_in_the_brand_name(self):
        self.no(drug("ZOLADEX", "IMPLANT", "SUBCUTANEOUS"), drug("ZOLADEX LA", "IMPLANT", "SUBCUTANEOUS"))

    def test_sr_and_xl(self):
        self.no(drug("BUPROPION SR", "TABLET (EXTENDED-RELEASE)"), drug("BUPROPION XL", "TABLET (EXTENDED-RELEASE)"))
        self.yes(drug("WELLBUTRIN XL", "TABLET (EXTENDED-RELEASE)"), drug("TEVA-BUPROPION XL", "TABLET (EXTENDED-RELEASE)"))

    def test_one_month_and_three_month_injection(self):
        f = "POWDER FOR SUSPENSION (SUSTAINED-RELEASE"
        self.no(drug("LUPRON DEPOT", f, "INTRAMUSCULAR", "7.5MG", injectable=True), drug("LUPRON DEPOT", f, "INTRAMUSCULAR", "22.5MG", injectable=True))

    def test_ordinary_switches_still_work(self):
        self.yes(drug("APO"), drug("TEVA", "CAPSULE"))
        self.yes(drug("A", "TABLET (ENTERIC-COATED)"), drug("B", "TABLET (DELAYED-RELEASE)"))
        self.yes(drug("A"), drug("B", "TABLET (IMMEDIATE-RELEASE)", strength="2MG"))

    def test_different_route(self):
        self.no(drug("A"), drug("B", route="TOPICAL"))


if __name__ == "__main__":
    unittest.main()
