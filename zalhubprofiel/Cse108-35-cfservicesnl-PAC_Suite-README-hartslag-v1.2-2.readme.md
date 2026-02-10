# CHANGELOG

## v1.2 — 2025-11-14 — Phase: Integratie
- **Status:** ACTIEF
- **Kernwijzigingen:**
    - Fase "Integratie" geactiveerd. Het systeem is nu een open, federatief domein.
    - `status.json` geüpgraded naar v1.2:
        - `phase: "Integratie"` tag toegevoegd.
        - `modules[]` array toegevoegd om de Triade dynamisch te laden.
        - `agents[]` array toegevoegd (PAC Federatie Niveau 1).
    - `PAC_Suite.html` geüpgraded naar v1.2:
        - Console laadt modules en agents nu dynamisch (geen hard-coded kaarten meer).
        - `setInterval` hook (30 sec) toegevoegd voor live data-refresh.
        - `PAC_VERSION` constante toegevoegd voor validatie.
    - Federatie-Matrix (de 4 domeinen) officieel gemaakt.