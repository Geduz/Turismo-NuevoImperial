# Turismo Nuevo Imperial

Recorrido virtual de 360° por el Sitio arqueológico, el Área de TI y la Plaza de Armas de Nuevo Imperial. La interfaz usa HTML, CSS y TypeScript. Vite sirve y compila el sitio, y Pannellum muestra las panorámicas.

## Desarrollo

```sh
npm install
npm run dev
```

## Verificación y compilación

- `npm run lint` revisa el código.
- `npm run build` verifica TypeScript y genera el sitio en `dist/`.
- `npm run preview` sirve la compilación en local.

La estructura de la página está en `index.html`, los controles del recorrido en `src/main.ts` y los estilos en `src/index.css`. Para agregar un destino, guarda la imagen en `public/panoramas/` y regístrala en la lista de ubicaciones de `src/main.ts`.
