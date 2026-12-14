"""Legal engine: rules of the amended ustawa o świadczeniach (art. 132aa–132ac), signed 11.12.2026.

Text reconstructed from Sejm prints 3193 (committee), 3193-A (2nd reading amendments adopted 22.10.2026,
votes 125–148) and Senate amendments 3337 adopted 19.11.2026 (all except No 15). Each rule has an id
that the page and the assumption register refer to (LAW-xx). Vectorised with numpy: every function takes
arrays (one value per doctor or per contract) and returns arrays.
"""
from dataclasses import dataclass
import numpy as np

MIN_WAGE_2027 = 4950.0          # zł, Rozporządzenie RM z 14.09.2026 (Dz.U. 2026 poz. 1213), from 1.01.2027
FT_HOURS_MONTH_AVG_2027 = 2008 / 12  # 167.33: 2027 = 261 weekdays − 10 holidays reducing time (incl. 2 Saturdays, art. 130 §2 KP) = 251 days × 8 h
# full-time norm of each month of 2027 (art. 130 KP: weekdays × 8 h, minus holidays, minus 8 h for a holiday on Saturday)
MONTH_HOURS_2027 = (152, 160, 176, 176, 144, 176, 176, 176, 176, 168, 160, 168)
assert sum(MONTH_HOURS_2027) == 2008


@dataclass(frozen=True)
class Law:
    min_wage: float = MIN_WAGE_2027
    ft_hours: float = FT_HOURS_MONTH_AVG_2027
    hours_multiple: float = 2.0      # LAW-01: ≤ 2 × full-time month, all providers incl. own practice
    hourly_frac: float = 1 / 20      # LAW-03: base hourly ≤ 1/20 of minimum wage
    per_fte_mult: float = 8.0        # LAW-04: per contract: FTE fraction × 8 minimum wages
    per_fte_mult_allow: float = 12.0  # LAW-04: ×12 with statutory allowances / managerial / teaching / high-spec
    total_mult: float = 16.0         # LAW-04: total across NFZ providers ≤ 16 minimum wages (avg ≤ 4 months)
    quarter_fte: float = 0.25        # LAW-07: min ¼ FTE in hospital (Senate amendment 11)
    hours_scope_all: bool = True     # LAW-01a: True = count hours at all providers; False = NFZ providers only

    @property
    def hours_cap(self) -> float:
        return self.hours_multiple * self.ft_hours

    @property
    def hourly_base_cap(self) -> float:
        return self.hourly_frac * self.min_wage

    @property
    def total_pay_cap(self) -> float:
        return self.total_mult * self.min_wage

    def contract_pay_cap(self, contract_hours, allowance):
        """LAW-04: cap for one NFZ contract = FTE fraction × 8 (or 12) minimum wages.

        The FTE fraction is the contract's hours over the full-time month. For B2B the act requires
        an hourly rate in the contract (art. 132aa ust. 19) and applies ust. 1 'odpowiednio' (ust. 6),
        so the effective hourly ceiling is min(1/20 MW, 8 MW / FT) for the standard case.
        """
        frac = np.asarray(contract_hours, float) / self.ft_hours
        mult = np.where(np.asarray(allowance, bool), self.per_fte_mult_allow, self.per_fte_mult)
        return frac * mult * self.min_wage

    def effective_hourly_cap(self, allowance):
        std = min(self.hourly_base_cap, self.per_fte_mult * self.min_wage / self.ft_hours)
        alw = self.per_fte_mult_allow * self.min_wage / self.ft_hours
        return np.where(np.asarray(allowance, bool), alw, std)


def hours_check(law: Law, hours_all, hours_nfz):
    """LAW-01/01a: hours counted and excess over the cap (readiness at home already excluded, LAW-02)."""
    counted = np.where(law.hours_scope_all, hours_all, hours_nfz)
    excess = np.maximum(0.0, counted - law.hours_cap)
    return counted, excess


def pay_check(law: Law, contract_hours, contract_pay, allowance, person_index, n_people):
    """LAW-03/04/05: NFZ pay above the per-contract and total caps.

    contract_* are flat arrays over NFZ contracts; person_index maps each to its doctor.
    Returns (allowed_pay_per_person, excess_pay_per_person, nfz_pay_per_person).
    """
    contract_pay = np.asarray(contract_pay, float)
    cap_c = law.contract_pay_cap(contract_hours, allowance)
    allowed_c = np.minimum(contract_pay, cap_c)
    nfz_pay = np.bincount(person_index, weights=contract_pay, minlength=n_people)
    allowed_pre = np.bincount(person_index, weights=allowed_c, minlength=n_people)
    allowed = np.minimum(allowed_pre, law.total_pay_cap)
    return allowed, nfz_pay - allowed, nfz_pay, allowed_pre


def quarter_fte_check(law: Law, contract_hours, is_hospital, exempt):
    """LAW-07/08: a hospital contract below ¼ FTE breaks the rule unless exempt (duty/shift work,
    geriatrics, pathomorphology, psychiatry) or the only hospital job (ust. 8)."""
    h = np.asarray(contract_hours, float)
    return np.asarray(is_hospital, bool) & ~np.asarray(exempt, bool) & (h < law.quarter_fte * law.ft_hours)


def monthly_hours_check(law: Law, hours_month):
    """LAW-01 read month by month (sensitivity): the same monthly hours against 2 × the norm of each month of 2027.
    Returns (months over the cap per person, excess hours per year per person). The main model uses the yearly
    average (2 × 167⅓ h); whether the cap is settled monthly or over a settlement period is a legal question."""
    h = np.asarray(hours_month, float)[:, None]
    cap = law.hours_multiple * np.array(MONTH_HOURS_2027, float)[None, :]
    over = np.maximum(0.0, h - cap)
    return (over > 0).sum(1), over.sum(1)
