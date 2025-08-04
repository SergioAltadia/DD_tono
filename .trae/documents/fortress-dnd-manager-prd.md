# Fortress D&D Manager: El Asedio del Mazo - Documento de Requerimientos del Producto

## 1. Product Overview
Fortress D&D Manager es un juego de estrategia y gestión con enfoque de rol, ambientado en un universo de fantasía medieval inspirado en Dungeons and Dragons. Los jugadores lideran una fortaleza que deben expandir, gestionar y defender usando un sistema de combate de cartas por turnos.
- El juego resuelve el problema de crear una experiencia estratégica compartida ideal para partidas de D&D, combinando gestión de recursos con combate táctico.
- Dirigido a jugadores de D&D y fanáticos de juegos de estrategia que buscan una experiencia de gestión profunda con elementos de rol.

## 2. Core Features

### 2.1 User Roles
| Rol | Método de Registro | Permisos Principales |
|-----|-------------------|---------------------|
| Jugador | Registro directo web/móvil | Puede gestionar fortaleza, comerciar, combatir y progresar |

### 2.2 Feature Module
Nuestro juego de gestión de fortaleza consiste en las siguientes páginas principales:
1. **Página Principal de la Fortaleza**: vista general de la fortaleza, nivel global, acceso a zonas de producción.
2. **Gestión de Zonas**: construcción y mejora de zonas (alquimia, herrería, taller de ítems, mercado, entrenamiento, cuartel).
3. **Contratación de Personal**: reclutamiento y asignación de personal especializado a las zonas.
4. **Mapa Global**: exploración y acceso a zonas de comercio y misiones.
5. **Sistema de Comercio**: intercambio de recursos y dinero con facciones y ciudades.
6. **Combate por Cartas**: sistema de batalla por turnos contra enemigos aleatorios.
7. **Inventario y Recursos**: gestión de recursos, dinero, cartas y objetos fabricados.

### 2.3 Page Details
| Página | Módulo | Descripción de Funcionalidad |
|--------|--------|------------------------------|
| Página Principal | Vista General | Mostrar nivel de fortaleza, estado de zonas, recursos disponibles, notificaciones de ataques |
| Página Principal | Navegación Rápida | Acceso directo a gestión de zonas, mapa global, inventario y combate |
| Gestión de Zonas | Construcción | Construir nuevas zonas (alquimia, herrería, taller, mercado, entrenamiento, cuartel) |
| Gestión de Zonas | Mejoras | Subir nivel de zonas existentes para aumentar eficiencia y capacidad |
| Gestión de Zonas | Asignación | Asignar personal contratado a zonas específicas para optimizar producción |
| Contratación | Reclutamiento | Contratar alquimistas, herreros, mercenarios y otros especialistas |
| Contratación | Gestión de Personal | Ver estadísticas del personal, reasignar trabajadores entre zonas |
| Mapa Global | Exploración | Navegar por el mapa para descubrir nuevas ubicaciones comerciales |
| Mapa Global | Viajes | Viajar a ciudades y facciones para establecer rutas comerciales |
| Sistema de Comercio | Intercambio | Comprar y vender recursos, dinero y objetos especiales |
| Sistema de Comercio | Relaciones | Gestionar relaciones diplomáticas con diferentes facciones |
| Combate por Cartas | Batalla por Turnos | Sistema de combate usando cartas de ataque/defensa, habilidades y tiempo |
| Combate por Cartas | Gestión de Mazo | Construir y personalizar mazos de cartas para diferentes estrategias |
| Combate por Cartas | Enemigos Aleatorios | Enfrentar enemigos generados proceduralmente con diferentes mazos |
| Inventario | Gestión de Recursos | Almacenar y organizar materiales, dinero y objetos fabricados |
| Inventario | Cartas | Coleccionar, organizar y gestionar cartas de combate |

## 3. Core Process

**Flujo Principal del Jugador:**
El jugador inicia en la página principal de la fortaleza donde puede ver el estado general. Desde ahí accede a la gestión de zonas para construir y mejorar áreas de producción. Contrata personal especializado y los asigna a las zonas para optimizar la producción. Utiliza el mapa global para explorar y establecer rutas comerciales, intercambiando recursos en el sistema de comercio. Cuando aparecen enemigos, entra al sistema de combate por cartas para defender la fortaleza. Los recursos obtenidos se gestionan en el inventario y se reinvierten en el crecimiento de la fortaleza.

```mermaid
graph TD
    A[Página Principal] --> B[Gestión de Zonas]
    A --> C[Mapa Global]
    A --> D[Combate por Cartas]
    A --> E[Inventario]
    B --> F[Contratación de Personal]
    C --> G[Sistema de Comercio]
    F --> B
    G --> E
    D --> E
    E --> B
```

## 4. User Interface Design

### 4.1 Design Style
- **Colores primarios:** Tonos tierra y dorado (#8B4513, #DAA520) para evocar fantasía medieval
- **Colores secundarios:** Verde bosque (#228B22) y azul acero (#4682B4) para elementos de interfaz
- **Estilo de botones:** Diseño medieval con bordes redondeados y efectos de relieve 3D
- **Fuente:** Tipografía serif medieval para títulos (18-24px) y sans-serif clara para texto (14-16px)
- **Layout:** Diseño basado en tarjetas con navegación superior fija y menús laterales deslizables
- **Iconografía:** Iconos estilo medieval con espadas, escudos, pergaminos y símbolos de D&D

### 4.2 Page Design Overview
| Página | Módulo | Elementos UI |
|--------|--------|-------------|
| Página Principal | Vista General | Layout de dashboard con tarjetas para cada zona, barra de recursos superior, indicador de nivel de fortaleza prominente |
| Página Principal | Navegación | Menú de navegación fijo superior con iconos medievales, acceso rápido a funciones principales |
| Gestión de Zonas | Construcción | Grid de zonas disponibles con preview visual, modal de construcción con costos y beneficios |
| Gestión de Zonas | Mejoras | Interface de upgrade con barras de progreso, comparación antes/después de estadísticas |
| Contratación | Reclutamiento | Lista de personal disponible con avatares estilo D&D, estadísticas y costos de contratación |
| Mapa Global | Exploración | Mapa interactivo estilo pergamino con ubicaciones descubiertas, rutas comerciales marcadas |
| Combate por Cartas | Batalla | Arena de combate con espacios para cartas, indicadores de vida/maná, efectos visuales de habilidades |
| Inventario | Gestión | Grid organizado por categorías con filtros, tooltips detallados para objetos y cartas |

### 4.3 Responsiveness
El producto es mobile-first con adaptación completa a desktop. Incluye optimización para interacciones táctiles en el sistema de cartas, gestos de arrastrar y soltar para asignación de personal, y navegación optimizada para pantallas pequeñas con menús colapsables.