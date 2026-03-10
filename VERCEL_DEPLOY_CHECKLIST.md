Vercel Deploy Checklist

1) Push repository a GitHub
   - Ejecuta el script `push_to_github.ps1` o sigue los comandos manuales:
     ```powershell
     git init
     git add .
     git commit -m "Initial commit: NoteSystem scaffold with auth, notes API and UI"
     git branch -M main
     git remote add origin https://github.com/AndersonDaniel09/NoteSystem.git
     git push -u origin main
     ```

2) Crear proyecto en Vercel
   - Entra a https://vercel.com y crea un nuevo proyecto.
   - Conecta el repositorio `AndersonDaniel09/NoteSystem`.

3) Configurar Environment Variables en Vercel
   - MONGODB_URI = (cadena de conexión MongoDB Atlas)
   - JWT_SECRET = (secreto fuerte)
   Agregar para Preview y Production.

4) Build & Deploy
   - Vercel detecta Next.js. Build command: `npm run build`.
   - Lanza deploy y espera que termine.

5) Pruebas básicas
   - Abrir URL pública de Vercel.
   - Crear cuenta (signup) y login.
   - Crear nota con fecha límite para verificar badges y color.
   - Editar y eliminar nota.
   - Verificar rutas protegidas redirigen cuando no autenticado.

6) Troubleshooting
   - Si falla el build, revisar Deploy -> View Build Logs en Vercel.
   - Errores de conexión a MongoDB: comprobar `MONGODB_URI`, IP whitelist y usuario/contraseña.
   - Errores de auth: revisar `JWT_SECRET` y cookies en responses.

7) Extras (opcional)
   - Añadir un dominio personalizado en Vercel.
   - Habilitar branch previews y revisar variables por entorno.
