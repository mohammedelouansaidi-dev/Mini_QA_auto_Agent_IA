# Dossier specs

Ce dossier décrit **ce qui est testé**, avant et après l'écriture du code.

| Fichier | Contenu | Rempli par |
|---|---|---|
| `<domaine>.md` | plan de test d'un domaine : scénarios, étapes, résultats attendus | agent planner, puis cas validés |
| `couverture.md` | liste de tous les cas automatisés, avec leur fichier de test | orchestrateur |

## Place dans l'architecture

```
specs/  (cas validés)  →  tests/  (tests UI et API)  →  src/  (Page Objects, client API, fixtures)
                             ↑
                           data/  (valeurs attendues)
```

## Utilisation

1. Chercher un cas : ouvrir `couverture.md`.
2. Ajouter un cas : lancer `/ajouter-test <fonctionnalité>` dans Claude Code. Les fichiers de ce dossier sont mis à jour automatiquement.

Installation, commandes et architecture complète : voir le [README principal](../README.md).
