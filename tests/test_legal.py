import numpy as np
import pytest
from model.legal import Law, hours_check, pay_check, quarter_fte_check

L = Law()


def test_constants_2027():
    assert L.hourly_base_cap == pytest.approx(247.5)
    assert L.total_pay_cap == pytest.approx(79_200)
    assert L.hours_cap == pytest.approx(2 * 2008 / 12)  # 334.67


def test_hours_scope_switch():
    c, e = hours_check(L, np.array([360.0]), np.array([300.0]))
    assert e[0] == pytest.approx(360 - 2 * 2008 / 12)
    c2, e2 = hours_check(Law(hours_scope_all=False), np.array([360.0]), np.array([300.0]))
    assert e2[0] == 0


def test_contract_cap_full_time():
    # one full-time contract: 8 MW = 39 600; with allowances 12 MW = 59 400
    assert L.contract_pay_cap(L.ft_hours, False) == pytest.approx(39_600)
    assert L.contract_pay_cap(L.ft_hours, True) == pytest.approx(59_400)


def test_effective_hourly_cap_standard_below_base_cap():
    # 8 MW / 167.33 h = 236.65 < 247.5: the monthly product binds first
    assert L.effective_hourly_cap(False) == pytest.approx(236.653, abs=0.01)


def test_total_cap_two_contracts():
    # two full-time contracts at 300 zł/h: each capped at 39 600, total 79 200 — exactly the 16 MW cap
    allowed, excess, nfz, _ = pay_check(L, np.array([L.ft_hours, L.ft_hours]), np.array([50_400, 50_400.0]),
                                     np.array([False, False]), np.array([0, 0]), 1)
    assert allowed[0] == pytest.approx(79_200)
    assert excess[0] == pytest.approx(100_800 - 79_200)


def test_total_cap_with_allowances_still_16mw():
    allowed, excess, _, _ = pay_check(L, np.array([L.ft_hours, L.ft_hours]), np.array([70_000, 70_000.0]),
                                   np.array([True, True]), np.array([0, 0]), 1)
    assert allowed[0] == pytest.approx(79_200)


def test_below_caps_no_excess():
    allowed, excess, _, _ = pay_check(L, np.array([160.0]), np.array([25_595.0]), np.array([False]), np.array([0]), 1)
    assert excess[0] == 0


def test_quarter_fte_rule():
    h = np.array([30, 30, 50.0]); hosp = np.array([True, True, True]); ex = np.array([False, True, False])
    assert quarter_fte_check(L, h, hosp, ex).tolist() == [True, False, False]
