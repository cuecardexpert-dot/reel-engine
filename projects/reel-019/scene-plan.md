# reel-019 · scene plan

Consumer tech · story format · faceless (0% on camera by request) · English, af_heart 1.1× · theme `cloud` · music `tech` · ~65 s.

| # | Spoken line (short) | Kind | Visual | Transition | Caption emphasis |
|---|---|---|---|---|---|
| S01 | ¥220 a month… biggest feature stopped working | V | BigNumber ¥220 (≈ ₹130) + "FEATURE BROKEN" | — | ¥220 a month |
| S02 | Remote wipe: stolen → one command → erased | V | ProcessFlow (the promise) | whip | remote wipe |
| S03 | 17 Nov, Aeon notice: Android 14+ wipe fails | V | HeadlineCard (summary of notice, source shown) | zoom | Aeon Mobile, Android 14 |
| S04 | "Remote control running" → lock, screen off, no wipe | V | Checklist ✓✓✗ | flash | No wipe |
| S05 | Not a hacker; Android security policy | V | NotEqual + "WHO BROKE IT?" | whip | Android's security policy |
| S06 | Device Admin phased out since Android 9/10 | V | Timeline 2018 → 2019 → 2023 → Nov 2026 | cut | Device Admin |
| S07 | Android 14: old wipe call on main user → error | V | TerminalCode wipeData → IllegalStateException (caveat: Aeon unconfirmed) | zoom | error |
| S08 | Cause not named; Kaspersky lists Data Wipe unavailable | V | Checklist | whip | Kaspersky's |
| S09 | Aeon deciding to keep feature at all | V | NotEqual keep vs drop | flash | keep the feature at all |
| S10 | Not sold in India; paid security apps sell anti-theft | V | BigNumber ≈ ₹130 + "ANTI-THEFT?" | zoom | anti-theft |
| S11 | Wallet: check wipe vs lock; Find Hub is free | V | Checklist "Before you renew" | whip | really wipe, just lock, Find Hub |

On-camera: 0% (job face = none). Visual changes every scene (~5–7 s) plus timed beats inside.

## Facts verified
- Aeon Mobile notice 17 Nov 2026, Security Plus wipe fails on Android 14+, phone shows "remote control running" then locks/screen off; Aeon blames Android security policy change; investigating whether to keep wipe (aeonmobile.jp via brief, ASCII.jp).
- ¥220/month incl. tax (aeonmobile.jp/option). ≈ ₹130 at ~₹0.59/¥ (BookMyForex mid-market, 13–14 Nov 2026).
- AOSP docs: apps targeting Android 14 calling wipeData on the main/system user get IllegalStateException; wipeDevice recommended.
- Device Admin deprecated for enterprise in Android 9; Android 10 restricts policies (Google device-admin-deprecation page).
- Kaspersky for Android known issues: Data Wipe unavailable on Android 14+.

## Not stated as fact
Exact API Aeon hit; why the issue surfaced only in Nov 2026; user numbers / refunds / fix date; whether other India-sold apps (Norton, Quick Heal, McAfee) are affected.

## Missing assets
Logos for Aeon / AhnLab / Kaspersky (Wikimedia rate-limited, HTTP 429). Scenes use text names only.
