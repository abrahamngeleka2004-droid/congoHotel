# Guide de correction du backend

## Problème identifié
Le backend essaie d'accéder à des colonnes qui n'existent pas dans la base de données :
- `Avenue`
- `Commune` 
- `Numero`
- `Province`
- `Quartier`
- `Ville`

## Solutions possibles

### Option 1 : Modifier le modèle Entity Framework
Dans votre projet backend, localisez le modèle `Utilisateur` et :

1. **Supprimer les propriétés manquantes** du modèle :
```csharp
// Supprimer ou commenter ces propriétés
// public string Avenue { get; set; }
// public string Commune { get; set; }
// public string Numero { get; set; }
// public string Province { get; set; }
// public string Quartier { get; set; }
// public string Ville { get; set; }
```

2. **Modifier la requête d'authentification** pour ne pas inclure ces colonnes :
```csharp
// Dans votre contrôleur UtilisateursController
public async Task<IActionResult> Authenticate([FromBody] LoginRequest request)
{
    var utilisateur = await _context.Utilisateurs
        .Include(u => u.Role)
        .Include(u => u.Site)
        .Include(u => u.Site.Societe)
        .Where(u => u.LoginUtilisateur == request.Login && u.MotDePasse == request.MotDePasse)
        .Select(u => new
        {
            u.IdUtilisateur,
            u.NomUtilisateur,
            u.PostNomUtilisateur,
            u.PrenomUtilisateur,
            u.LoginUtilisateur,
            u.EmailUtilisateur,
            u.NumeroTelephoneUtilisateur,
            u.AdressePhysiqueUtilisateur, // Garder seulement cette colonne
            u.PhotoUtilisateur,
            u.SexeUtilisateur,
            u.DateNaissanceUtilisateur,
            u.IdRole,
            Role = new { u.Role.IdRole, u.Role.NomRole },
            u.IdSite,
            Site = new { u.Site.IdSite, u.Site.NomSite },
            Societe = new { u.Site.Societe.IdSociete, u.Site.Societe.RaisonSocial }
        })
        .FirstOrDefaultAsync();
    
    // ... reste du code
}
```

### Option 2 : Créer une migration Entity Framework
Si vous utilisez Entity Framework avec des migrations :

```bash
# Créer une nouvelle migration
dotnet ef migrations add RemoveAddressColumns

# Appliquer la migration
dotnet ef database update
```

### Option 3 : Modifier la requête SQL directement
Si vous utilisez des requêtes SQL brutes, modifiez-les pour ne pas inclure les colonnes manquantes.

## Vérification
Après les modifications :
1. Redémarrez le serveur backend
2. Testez l'authentification avec les identifiants : `jk` / `123456`
3. Vérifiez que l'erreur 500 ne se produit plus

## Recommandation
La **Solution 1** (mise à jour du schéma de base de données) est recommandée car elle préserve la structure complète des adresses. Si vous choisissez cette option, exécutez le script `database_schema_fix.sql` sur votre base de données. 