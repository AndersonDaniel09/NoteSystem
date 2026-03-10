# NoteSystem

Aplicación de notas sencilla con Next.js, Tailwind y MongoDB.

Setup:

```bash
cp .env.example .env.local
# editar .env.local con MONGODB_URI
npm install
npm run dev
```

Endpoints API:
- `GET /api/notes` listar notas
- `POST /api/notes` crear nota (body JSON)
- `PUT /api/notes` actualizar nota (body JSON con _id)
- `DELETE /api/notes` eliminar nota (body JSON con _id)

Despliegue en Vercel
-------------------

Recomendado: conecta este repositorio a Vercel (GitHub/GitLab/Bitbucket) y configura las variables de entorno en el panel del proyecto.

Variables de entorno necesarias (configurar en Vercel):
- `MONGODB_URI` — cadena de conexión de MongoDB Atlas (ej: `mongodb+srv://user:pass@cluster0.../dbname`)
- `JWT_SECRET` — secreto para firmar tokens JWT

Pasos rápidos:

1. Haz push del repositorio a GitHub.
2. En Vercel, crea un nuevo proyecto y conecta el repositorio.
3. En Settings → Environment Variables, añade `MONGODB_URI` y `JWT_SECRET` (para Production y Preview).
4. Build command: `npm run build` (Vercel detecta Next.js automáticamente).
5. Deploy: Vercel ejecutará el build y desplegará la app.

Comandos útiles locales:
```bash
cp .env.example .env.local
# editar .env.local con valores reales
npm install
npm run dev
```

Notas:
- Asegúrate de no subir archivos `.env.local` al repositorio (está en `.gitignore`).
- Si usas MongoDB Atlas revisa que tu IP esté permitida o habilita acceso desde cualquier IP (mejor: añadir la IP de Vercel o usar accesos gestionados).
- Después del primer despliegue, abre la URL del proyecto y pruébalo.
