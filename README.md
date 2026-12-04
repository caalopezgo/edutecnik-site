# Edutecnik — Sitio público

Sitio bilingüe (ES/EN) de Edutecnik .

## Estado

- ✅ **Código**: GitHub en https://github.com/caalopezgo/edutecnik-site
- ✅ **Deployado**: Vercel en https://edutecnik-site.vercel.app
- ✅ **Dominio agregado en Vercel**: `edutecnik.com` (estado: "Invalid Configuration" — esperando DNS)
- ⏳ **DNS en Wix**: PENDIENTE (último paso)

## Próximos pasos

### 1. Terminar DNS en Wix (5 minutos)

En **Wix → Dominios → edutecnik.com → Editar DNS**, agrega este registro:

| Tipo | Nombre | Valor |
|------|--------|-------|
| A | @ | 216.198.79.1 |

Guarda. Espera 10-30 min a que propague.

Cuando esté listo, Vercel mostrará ✅ en lugar de "Invalid Configuration".

### 2. Verificar en Vercel

Una vez que DNS propague, `edutecnik.com` apuntará a tu sitio. Vercel lo confirmará automáticamente.

## Continuar desde otro computador

```bash
git clone https://github.com/caalopezgo/edutecnik-site.git
cd edutecnik-site
```

Para editar y probar localmente:

```bash
python3 -m http.server 4321 --directory .
```

Luego abre http://localhost:4321

## Estructura

- `plantilla/pagina.html`: la página, con cada texto como `[[español||english]]`
- `plantilla/construir.py`: genera `index.html` (EN) y `es/index.html` (ES). No edites esos dos a mano.
- `styles.css`, `main.js`: estilos (paleta de la app) y movimiento
- `og-image.png`: vista previa para redes

## Deploy automático

Cada push a `main` en GitHub redespliega en Vercel automáticamente.

```bash
git add .
git commit -m "tu mensaje"
git push
```

En ~1 min aparece en producción.

## Notas

- Contraste de texto está en WCAG AA (público web).
- Sin build step — HTML/CSS/JS directos, listos para Vercel.
