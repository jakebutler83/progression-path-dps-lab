# Progression Path DPS Lab

An independent fork of Weird Gloop's OSRS Wiki DPS calculator, licensed under
GNU GPL version 3. Not an official OSRS Wiki, Jagex or RuneLite product.

Upstream: https://github.com/weirdgloop/osrs-dps-calc
Merged upstream revision: 498bd2ae666c83b0af3ac2265076ed237a27d1aa

November 6, 2026 changes (local/unpublished until intentionally released):
- Adopt upstream's new RootStore, worker lifecycle, combat mechanics and data.
- Preserve same-site embedding, scoped companion imports, native dialog bounds,
  content-sized layout, GPL attribution and local-only fragment sharing.
- Import actual Farming levels; reject unknown targets before replacing a setup.
- Advertise supported new-content imports through the bound frame handshake.
- Add the verified Amulet of sight snapshot missing from upstream's generated data.
- Add Archive combat and exact-item import regression tests. Zorya's tome follow-up
  special-attack buffs remain an upstream limitation, not a claim of full support.

Progression Path modifications dated October 11, 2026:
- Combat-workbench layout, responsive theme, target shortcuts and live metrics.
- Explicit local JSON import from Progression Path; no login or bank API access.
- Local-only calculation and fragment-based share links; no Wiki shortlink uploads.
- Removed click telemetry. Self-hosted existing item/monster images.
- Updated the Next.js build dependency to the patched 15.5 release line.

Calculation algorithms and regression tests are retained from upstream. They are
not guaranteed to support every future item or mechanic. Accuracy depends on
equipment, charges, prayers, styles, raid scaling and monster phase. Expected
time to kill assumes attack uptime and does not model every encounter.

Original software copyright belongs to its contributors, including Jayden Bailey
and Weird Gloop. See LICENSE and upstream history. GPL does not grant rights to
Jagex artwork or trademarks. Wiki-derived game data/images retain their notices:
https://oldschool.runescape.wiki/w/RuneScape:Copyrights

This is a separately licensed calculator module, served under the existing
Progression Path website at /dps-calculator/ and shown inside its DPS Lab tab.
No separate user-facing website is needed. The source repository exists for
GPL source availability and maintenance, not as a second hosted product.
The native shell loads the hosted module; its engine is not bundled in the IPA.
Embedded sessions do not restore another character's browser-global setup.
Publish complete corresponding fork source with every distributed build,
including modified source, build scripts and the exact dependency lockfile.
The public footer links the complete GitHub source archive for the exact build
commit: https://github.com/jakebutler83/progression-path-dps-lab
