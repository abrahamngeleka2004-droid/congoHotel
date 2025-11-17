# Guide de correction du problème PhotoUtilisateur côté backend

## Problème identifié
L'erreur `System.InvalidCastException: Unable to cast object of type 'System.Byte[]' to type 'System.String'` indique que :

1. **La colonne `PhotoUtilisateur`** est stockée en `VARBINARY` dans la base de données
2. **Le code C#** essaie de la lire comme une `string`
3. **Entity Framework** ne peut pas convertir automatiquement `Byte[]` vers `String`

## Solutions possibles

### Option 1 : Modifier la base de données (Recommandée)
Exécutez le script `database_photo_fix.sql` pour convertir la colonne en `NVARCHAR(MAX)`.

### Option 2 : Modifier le code C# pour gérer les byte[]

Si vous préférez garder le type `VARBINARY`, modifiez votre modèle C# :

#### 1. Modifier le modèle Utilisateur
```csharp
public class Utilisateur
{
    // ... autres propriétés ...
    
    // Changer le type de PhotoUtilisateur
    public byte[] PhotoUtilisateur { get; set; }  // Au lieu de string
    
    // ... autres propriétés ...
}
```

#### 2. Modifier la méthode d'authentification
```csharp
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
            u.AdressePhysiqueUtilisateur,
            // Convertir byte[] en base64 string pour l'API
            PhotoUtilisateur = u.PhotoUtilisateur != null ? 
                Convert.ToBase64String(u.PhotoUtilisateur) : null,
            u.SexeUtilisateur,
            u.DateNaissanceUtilisateur,
            u.IdRole,
            Role = new { u.Role.IdRole, u.Role.NomRole },
            u.IdSite,
            Site = new { u.Site.IdSite, u.Site.NomSite },
            Societe = new { u.Site.Societe.IdSociete, u.Site.Societe.RaisonSocial }
        })
        .FirstOrDefaultAsync();
    
    if (utilisateur == null)
    {
        return Unauthorized(new { message = "Identifiants incorrects" });
    }
    
    return Ok(utilisateur);
}
```

#### 3. Modifier les méthodes de création/modification
```csharp
// Pour la création d'utilisateur
public async Task<IActionResult> Create([FromBody] CreateUtilisateurRequest request)
{
    var utilisateur = new Utilisateur
    {
        // ... autres propriétés ...
        
        // Convertir base64 string en byte[]
        PhotoUtilisateur = !string.IsNullOrEmpty(request.Photo) ? 
            Convert.FromBase64String(request.Photo.Replace("data:image/jpeg;base64,", "")) : null
    };
    
    // ... reste du code
}

// Pour la modification d'utilisateur
public async Task<IActionResult> Update(int id, [FromBody] UpdateUtilisateurRequest request)
{
    var utilisateur = await _context.Utilisateurs.FindAsync(id);
    if (utilisateur == null)
        return NotFound();
    
    // ... autres propriétés ...
    
    // Convertir base64 string en byte[] si une nouvelle photo est fournie
    if (!string.IsNullOrEmpty(request.Photo))
    {
        utilisateur.PhotoUtilisateur = Convert.FromBase64String(
            request.Photo.Replace("data:image/jpeg;base64,", "")
        );
    }
    
    // ... reste du code
}
```

#### 4. Créer les classes de requête
```csharp
public class CreateUtilisateurRequest
{
    // ... autres propriétés ...
    public string Photo { get; set; }  // base64 string
}

public class UpdateUtilisateurRequest
{
    // ... autres propriétés ...
    public string Photo { get; set; }  // base64 string
}
```

## Vérification
Après les modifications :
1. **Redémarrez le serveur backend**
2. **Testez l'authentification** avec les identifiants : `jk` / `123456`
3. **Vérifiez que l'erreur 500 ne se produit plus**

## Recommandation
La **Option 1** (modifier la base de données) est plus simple et évite de modifier le code C#. Elle est recommandée sauf si vous avez des contraintes spécifiques pour garder le type `VARBINARY`. 