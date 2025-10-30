# 🏰 Fortress D&D Manager: El Asedio del Mazo

**Un juego de gestión de fortaleza con combate basado en cartas y mecánicas de D&D**

[![Deploy Status](https://img.shields.io/badge/Deploy-Vercel-brightgreen)](https://traefnejbqh6-saparicio-3670-saparicio-altadiagroups-projects.vercel.app)
[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub%20Actions-blue)](https://github.com/features/actions)
[![Tests](https://img.shields.io/badge/Tests-Vitest-brightgreen)](https://vitest.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Phaser](https://img.shields.io/badge/Phaser-3.70-orange)](https://phaser.io/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Accessibility](https://img.shields.io/badge/Accessibility-WCAG%202.1-green)](https://www.w3.org/WAI/WCAG21/quickref/)
[![i18n](https://img.shields.io/badge/i18n-ES%20%7C%20EN-blue)](src/lib/i18n.ts)

## 🎮 Jugar Ahora

**🌐 [Jugar en Línea](https://traefnejbqh6-saparicio-3670-saparicio-altadiagroups-projects.vercel.app)**

## 📖 Descripción

Fortress D&D Manager es un innovador juego que combina la gestión estratégica de fortalezas con emocionantes combates basados en cartas, todo enmarcado en un universo inspirado en Dungeons & Dragons. Construye y administra tu fortaleza, recluta personal especializado, explora el mundo y defiende tu territorio en batallas tácticas.

## ✨ Características Principales

### 🏗️ Gestión de Fortaleza
- **Construcción de Zonas**: Alquimia, Herrería, Taller, Mercado, Entrenamiento y Cuarteles
- **Sistema de Recursos**: Oro, Materiales, Comida y Población
- **Progresión**: Mejora tu fortaleza y desbloquea nuevas capacidades
- **Validación de Datos**: Sistema robusto con Zod para integridad de datos

### 👥 Gestión de Personal
- **6 Tipos de Personal**: Alquimista, Herrero, Artesano, Mercader, Entrenador y Guardia
- **Sistema de Niveles**: Cada miembro del personal puede subir de nivel
- **Asignación Estratégica**: Asigna personal a zonas específicas para maximizar la eficiencia

### ⚔️ Combate Basado en Cartas
- **Sistema de Turnos**: Combate estratégico por turnos
- **4 Tipos de Cartas**: Ataque, Defensa, Habilidad y Tiempo
- **Gestión de Maná**: Administra tus recursos para usar las cartas más poderosas
- **Cartas de Tiempo**: Mecánica única que afecta el flujo del combate

### 🗺️ Exploración y Comercio
- **Mapa Global**: Explora diferentes ubicaciones
- **Sistema de Comercio**: Establece rutas comerciales
- **Reputación**: Construye relaciones con diferentes facciones
- **Eventos Aleatorios**: Encuentra tesoros, enemigos y oportunidades

### 💾 Persistencia de Datos
- **Guardado Automático**: Tu progreso se guarda automáticamente cada 30 segundos
- **Guardado Manual**: Guarda tu partida cuando quieras
- **Importar/Exportar**: Respalda y restaura tus datos de juego
- **Validación Segura**: Validación de datos antes de guardar y cargar

### ♿ Accesibilidad
- **Navegación por Teclado**: Atajos de teclado para todas las acciones principales
- **Screen Reader Support**: ARIA labels y roles semánticos
- **Focus Management**: Gestión inteligente del foco
- **Reduced Motion**: Respeta las preferencias de movimiento reducido

### 🌐 Internacionalización
- **Múltiples Idiomas**: Español e Inglés
- **Cambio Dinámico**: Cambia el idioma sin recargar
- **Formateo de Números**: Formateo localizado de números y fechas

### 🚀 Rendimiento
- **Lazy Loading**: Carga diferida de componentes
- **Code Splitting**: División automática del código
- **React.memo**: Optimización de re-renders
- **Performance Monitoring**: Monitoreo de FPS y métricas

### 🛡️ Calidad y Fiabilidad
- **Error Boundaries**: Captura y manejo elegante de errores
- **Type Safety**: TypeScript estricto en toda la aplicación
- **Automated Testing**: Suite completa de tests unitarios
- **CI/CD**: Integración y despliegue continuos con GitHub Actions

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18** - Biblioteca de interfaz de usuario
- **TypeScript** - Tipado estático para JavaScript
- **Vite** - Herramienta de construcción rápida
- **Tailwind CSS** - Framework de CSS utilitario
- **Zustand** - Gestión de estado ligera y rápida

### Motor de Juego
- **Phaser.js 3.70** - Motor de juegos 2D para web
- **Canvas API** - Renderizado de gráficos
- **WebGL** - Aceleración por hardware

### Calidad y Testing
- **Vitest** - Framework de testing ultrarrápido
- **React Testing Library** - Testing de componentes React
- **Zod** - Validación de esquemas TypeScript-first
- **ESLint** - Linter para JavaScript/TypeScript

### Herramientas de Desarrollo
- **GitHub Actions** - CI/CD automatizado
- **PostCSS** - Procesador de CSS
- **Error Boundaries** - Manejo robusto de errores
- **i18n System** - Internacionalización ES/EN

### Despliegue
- **Vercel** - Plataforma de despliegue
- **CDN Global** - Distribución mundial de contenido

## 🚀 Instalación y Desarrollo

### Prerrequisitos
- Node.js 18+ 
- npm o yarn

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd DD_tono

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

### Scripts Disponibles

```bash
# Desarrollo
npm run dev              # Inicia el servidor de desarrollo
npm run build            # Construye la aplicación para producción
npm run preview          # Vista previa de la construcción
npm run lint             # Ejecuta el linter
npm run check            # Verificación de tipos TypeScript

# Testing
npm run test             # Ejecuta tests en modo watch
npm run test:run         # Ejecuta tests una vez
npm run test:ui          # Ejecuta tests con interfaz gráfica
npm run test:coverage    # Genera reporte de cobertura

# API (opcional)
npm run server:dev       # Inicia el servidor API en desarrollo
```

## 🎯 Cómo Jugar

### Inicio
1. **Accede al juego** en tu navegador
2. **Explora la interfaz** principal de tu fortaleza
3. **Revisa tus recursos** iniciales (Oro, Materiales, Comida, Población)

### Gestión Básica
1. **Construye Zonas**: Haz clic en "Zonas" para construir nuevas instalaciones
2. **Contrata Personal**: Ve a "Personal" para reclutar trabajadores
3. **Asigna Trabajadores**: Arrastra personal a las zonas para activar la producción

### Combate
1. **Explora el Mapa**: Busca enemigos y desafíos
2. **Inicia Combate**: Selecciona un enemigo para luchar
3. **Usa tus Cartas**: Gestiona tu maná y elige las cartas correctas
4. **Estrategia**: Combina cartas de ataque, defensa y habilidades

### Progresión
1. **Mejora tu Fortaleza**: Usa recursos para expandir y mejorar
2. **Sube de Nivel**: Gana experiencia en combate y gestión
3. **Desbloquea Contenido**: Accede a nuevas zonas, personal y cartas

## 📱 Compatibilidad

- ✅ **Navegadores Modernos**: Chrome, Firefox, Safari, Edge
- ✅ **Dispositivos Móviles**: Responsive design para tablets y móviles
- ✅ **Resoluciones**: Adaptable desde 320px hasta 4K
- ✅ **Controles Táctiles**: Optimizado para pantallas táctiles

## 🏗️ Arquitectura del Proyecto

```
src/
├── components/          # Componentes React
│   ├── GameContainer.tsx   # Contenedor principal del juego
│   └── Empty.tsx          # Componente de estado vacío
├── game/               # Motor del juego Phaser
│   ├── Game.ts            # Clase principal del juego
│   ├── GameConfig.ts      # Configuración de Phaser
│   ├── GameStateManager.ts # Gestión de estado global
│   └── scenes/            # Escenas del juego
│       ├── FortressScene.ts   # Escena principal
│       ├── CombatScene.ts     # Combate
│       ├── ZonesScene.ts      # Gestión de zonas
│       ├── StaffScene.ts      # Gestión de personal
│       ├── MapScene.ts        # Mapa mundial
│       ├── TradeScene.ts      # Comercio
│       ├── InventoryScene.ts  # Inventario
│       ├── SettingsScene.ts   # Configuración
│       └── UIScene.ts         # Interfaz de usuario
├── types/              # Definiciones TypeScript
│   └── game.ts            # Tipos del juego
├── styles/             # Estilos CSS
│   └── game.css           # Estilos específicos del juego
└── pages/              # Páginas React
    └── Home.tsx           # Página principal
```

## 🎨 Diseño Visual

- **Tema Medieval**: Paleta de colores tierra y dorado
- **Interfaz Intuitiva**: Diseño limpio y fácil de navegar
- **Iconografía Consistente**: Iconos temáticos para cada elemento
- **Animaciones Suaves**: Transiciones fluidas entre estados
- **Responsive**: Adaptable a cualquier tamaño de pantalla

## 🔧 Configuración Avanzada

### Variables de Entorno

```env
# Desarrollo
VITE_API_URL=http://localhost:3001
VITE_GAME_DEBUG=true

# Producción
VITE_API_URL=https://your-api.com
VITE_GAME_DEBUG=false
```

### Personalización

- **Constantes del Juego**: Modifica `src/game/GameConfig.ts`
- **Estilos**: Personaliza `src/styles/game.css`
- **Tipos**: Extiende `src/types/game.ts`

## 🐛 Solución de Problemas

### Problemas Comunes

**El juego no carga:**
- Verifica que JavaScript esté habilitado
- Limpia la caché del navegador
- Revisa la consola del desarrollador

**Rendimiento lento:**
- Cierra otras pestañas del navegador
- Verifica que WebGL esté disponible
- Reduce la calidad gráfica en configuración

**Datos perdidos:**
- El juego usa Local Storage del navegador
- Exporta tus datos regularmente como respaldo
- No uses modo incógnito para sesiones largas

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 🆕 Mejoras Recientes

### Sistema de Testing Completo
- ✅ Framework Vitest configurado
- ✅ React Testing Library integrado
- ✅ Cobertura de código
- ✅ Tests unitarios para utilidades y componentes

### Manejo Robusto de Errores
- ✅ Error Boundaries en toda la aplicación
- ✅ Sistema centralizado de logging
- ✅ Categorización y severidad de errores
- ✅ Reportes de error detallados

### Validación de Datos
- ✅ Schemas Zod para toda la data del juego
- ✅ Validación en guardado/carga
- ✅ Type-safety mejorado
- ✅ Prevención de corrupción de datos

### Accesibilidad Mejorada
- ✅ Atajos de teclado completos
- ✅ ARIA labels y roles
- ✅ Screen reader support
- ✅ Focus management
- ✅ Respeto por preferencias del usuario

### Internacionalización
- ✅ Sistema i18n completo
- ✅ Español e Inglés
- ✅ Formateo localizado
- ✅ Cambio dinámico de idioma

### Optimizaciones de Rendimiento
- ✅ Lazy loading de componentes
- ✅ Code splitting automático
- ✅ React.memo optimizations
- ✅ Performance hooks
- ✅ FPS monitoring

### CI/CD
- ✅ GitHub Actions workflows
- ✅ Tests automatizados
- ✅ Linting automático
- ✅ Build y deploy automatizado
- ✅ Security scanning

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor revisa [CONTRIBUTING.md](CONTRIBUTING.md) para más detalles.

Proceso rápido:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Contacto

- **Proyecto**: Fortress D&D Manager
- **Versión**: 1.0.0
- **Estado**: Producción
- **Demo**: [Jugar Ahora](https://traefnejbqh6-saparicio-3670-saparicio-altadiagroups-projects.vercel.app)

---

**¡Construye tu fortaleza, recluta tu ejército y conquista el reino! 🏰⚔️🎲**
