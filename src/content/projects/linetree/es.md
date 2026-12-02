---
title: 'LineTree'
description: 'Aplicación web para la gestión y visualización interactiva de árboles genealógicos, basada en una arquitectura de microservicios que combina persistencia documental, grafos semánticos e inferencia de relaciones familiares.'
tags:
  - 'NestJS'
  - 'React'
  - 'MongoDB'
  - 'GraphDB'
  - 'Microservicios'
---

## Origen del proyecto

LineTree es un proyecto que desarrollé como Trabajo Fin de Grado, titulado «Aplicación web interactiva para la creación, gestión y visualización de árboles genealógicos».

Durante el análisis inicial estudié distintas herramientas genealógicas, como Gramps, FamilySearch, MyHeritage y Ancestry, prestando especial atención a la gestión de relaciones familiares y la portabilidad de los datos. Muchas de las plataformas comerciales analizadas estaban vinculadas a modelos propietarios o a funcionalidades de pago.

Mi objetivo era desarrollar una alternativa gratuita y de **código abierto** que permitiera gestionar la información familiar sin depender de un proveedor concreto.

## Gestión de árboles genealógicos

Una vez registrado, el usuario accede a un espacio personal donde se muestran sus árboles genealógicos, desde el que puede crear nuevos árboles, consultar los existentes y eliminarlos. También puede importar archivos GEDCOM para continuar trabajando sobre una genealogía existente.

Cada árbol mantiene su propio conjunto de personas y relaciones. La construcción parte de un nodo inicial y permite incorporar nuevos familiares de forma progresiva, directamente desde la representación gráfica.

<figure>

![Panel de gestión de LineTree con varios árboles genealógicos y las opciones de creación e importación.](../../../assets/projects/linetree/trees-dashboard.png)

<figcaption>Espacio personal de gestión de árboles genealógicos, con opciones de creación e importación.</figcaption>
</figure>

La pantalla de edición reúne el árbol interactivo y un panel lateral con la información de la persona seleccionada. Desde el árbol se puede explorar la estructura familiar mediante zoom y desplazamiento, acceder a otras ramas y añadir familiares sin abandonar el contexto de la genealogía.

<figure>

![Editor interactivo de LineTree mostrando un árbol de varias generaciones y sus conexiones familiares.](../../../assets/projects/linetree/tree-editor.png)

<figcaption>Vista interactiva del árbol genealógico, con navegación y selección de sus integrantes.</figcaption>
</figure>

Cada persona dispone de una ficha con sus datos personales y fechas relevantes. Esta información se gestiona de forma independiente de las relaciones familiares, permitiendo editarla sin modificar la estructura del árbol.

<figure>

![Panel lateral de LineTree con los datos personales, fechas y lugares de una persona ficticia y sus opciones de edición.](../../../assets/projects/linetree/person-detail.png)

<figcaption>Consulta y edición de la información de una persona desde el panel lateral del árbol.</figcaption>
</figure>

## Modelado de relaciones familiares

Una de las primeras decisiones del proyecto fue distinguir entre el **modelo de almacenamiento** y el **modelo de visualización**. Aunque hablamos de árboles genealógicos, la estructura de datos no se ajusta necesariamente a un árbol tradicional: una persona puede tener varios descendientes, más de una pareja y conexiones con distintas ramas familiares.

Una estructura jerárquica resulta adecuada para mostrar generaciones, pero impone restricciones a la hora de modelar vínculos entre personas. Un grafo dirigido, en cambio, permite representar cada relación de forma independiente, indicando tanto su dirección como su significado.

Por ello, LineTree utiliza tres conceptos principales en su dominio:

<div class="case-study-table">

| Entidad  | Responsabilidad                                                                |
| -------- | ------------------------------------------------------------------------------ |
| Árbol    | Agrupa los nodos de una genealogía, su nombre y su propietario.                |
| Nodo     | Representa a una persona mediante un identificador y sus atributos personales. |
| Relación | Vincula dos nodos e indica el tipo de vínculo y el árbol al que pertenece.     |

</div>

A partir de cualquier nodo se puede añadir un progenitor, un hijo o una pareja. Estos vínculos permiten construir estructuras familiares más amplias sin necesidad de almacenar explícitamente cada posible denominación de parentesco.

Esta separación también permite diferenciar las entidades de negocio, los documentos de persistencia y las estructuras destinadas a la interfaz.

## Arquitectura y persistencia

Para organizar el backend elegí **NestJS y TypeScript**, aprovechando la estructura modular del framework, su sistema de inyección de dependencias y su soporte para servicios distribuidos. El proyecto se organiza en un monorepo que contiene las aplicaciones del backend y bibliotecas compartidas de contratos e infraestructura.

<div class="case-study-table">

| Componente | Responsabilidad                                                                                    |
| ---------- | -------------------------------------------------------------------------------------------------- |
| Frontend   | Interfaz web para gestionar cuentas, árboles y personas, y representar gráficamente la genealogía. |
| Gateway    | API REST de entrada, autenticación y comunicación con los servicios internos.                      |
| Users      | Gestión y persistencia de las cuentas de usuario.                                                  |
| Genealogy  | Gestión de árboles, personas y relaciones, inferencia e intercambio de información genealógica.    |

</div>

El navegador se comunica con el gateway mediante HTTP y una API REST. Internamente, el gateway utiliza llamadas RPC sobre TCP a los microservicios. Esto permite separar las responsabilidades del sistema sin trasladar la complejidad de la comunicación distribuida al cliente.

<figure>

![Diagrama de LineTree con el frontend React, la API Gateway NestJS, los servicios Users y Genealogy, MongoDB, GraphDB y los protocolos de comunicación.](../../../assets/projects/linetree/architecture.png)

<figcaption>Arquitectura de contenedores: API REST hacia el gateway, RPC sobre TCP hacia los servicios y persistencia documental y semántica.</figcaption>
</figure>

La organización interna del backend aplica principios de **Domain-Driven Design (DDD)** y el patrón repositorio. Las entidades representan los conceptos del dominio, los servicios coordinan las operaciones y las implementaciones de persistencia traducen esos modelos a la tecnología de almacenamiento correspondiente. Los DTO y mecanismos de validación de NestJS delimitan los datos que entran al sistema.

La persistencia combina dos tecnologías:

- **MongoDB**, mediante Mongoose, almacena usuarios, árboles y los datos descriptivos de las personas. Su modelo documental permite gestionar atributos opcionales sin imponer una estructura relacional rígida.
- **GraphDB** almacena las relaciones genealógicas como tripletas RDF. Su modelo permite recorrer vínculos, construir subgrafos y expresar consultas semánticas sobre el parentesco.

La elección de dos motores responde a la naturaleza diferente de los datos. No todos los elementos del dominio necesitan almacenarse como grafos, ni todas las relaciones se benefician de quedar embebidas en documentos. A cambio, las operaciones que modifican personas y relaciones deben coordinar ambas fuentes de persistencia.

## Grafos semánticos

Las relaciones familiares se almacenan mediante RDF, un modelo que permite representar vínculos entre entidades con un significado explícito. LineTree utiliza el vocabulario de **schema.org** para describir personas y relaciones, y SPARQL para consultar y modificar los grafos.

Cada árbol genealógico dispone de su propio grafo nombrado en GraphDB, lo que permite mantener sus relaciones separadas de las de otros árboles, incluso dentro de un mismo repositorio.

Al recuperar una genealogía, el backend combina las relaciones almacenadas en GraphDB con los datos personales de MongoDB y los representa en **JSON-LD**. Este formato conserva el significado de la información genealógica y facilita su intercambio con otros sistemas.

## Motor de inferencia

Durante el desarrollo exploré el motor de inferencia de GraphDB, pero las relaciones generadas no conservaban el contexto del grafo nombrado de cada árbol. Para resolver esta limitación, desarrollé un **motor de inferencia propio** en el backend.

El motor aplica reglas de parentesco a las relaciones introducidas por el usuario para deducir automáticamente nuevos vínculos. Por ejemplo, al añadir un progenitor se genera la relación inversa de descendencia, y al añadir una pareja se establece el vínculo en ambos sentidos.

Las reglas también permiten deducir relaciones más complejas a partir de las conexiones existentes, bajo las condiciones definidas en el modelo. Las nuevas relaciones se comprueban para evitar duplicados y se incorporan al mismo grafo, pudiendo activar nuevas inferencias.

De este modo, el usuario no necesita introducir cada relación manualmente y el sistema mantiene los vínculos generados dentro del árbol correspondiente.

## Visualización interactiva

Las bibliotecas de visualización exploradas durante el desarrollo no ofrecían la flexibilidad necesaria para representar parejas, descendientes y distintas ramas familiares respetando su organización generacional.

Por ello, desarrollé un algoritmo propio que parte de un nodo raíz y distribuye las personas según sus relaciones: las parejas se sitúan en el mismo nivel y los descendientes en las generaciones inferiores. **D3.js** se encarga de representar el resultado mediante SVG y proporcionar las interacciones de zoom, desplazamiento y selección de nodos.

<figure>

![Rama principal de la familia Morales Vega, con varias generaciones, personas con distintas parejas e hijos de cada una de ellas.](../../../assets/projects/linetree/complex-tree-main.png)

<figcaption>Distribución de varias generaciones, parejas y descendientes en la rama principal de una genealogía.</figcaption>
</figure>

Cuando una persona tiene ascendientes en otra rama familiar, la interfaz muestra un indicador que permite cambiar la vista y explorar esa rama sin abandonar el árbol genealógico.

<figure>

![Rama familiar de Isabel Serrano Martín, accesible desde la rama principal de la familia Morales Vega.](../../../assets/projects/linetree/complex-tree-branch.png)

<figcaption>Vista de una rama secundaria de la misma genealogía.</figcaption>
</figure>

La separación entre el cálculo de las posiciones y el renderizado permite evolucionar la representación gráfica de forma independiente.

## Interoperabilidad

La portabilidad de la información era uno de los requisitos centrales del TFG. Para ello, LineTree incorpora importación y exportación en **GEDCOM**, un formato de texto estructurado ampliamente utilizado por herramientas genealógicas.

En lugar de depender de una biblioteca que gestionara todo el proceso, implementé un servicio de intercambio que transforma los datos entre el modelo propio de la aplicación y la estructura del formato GEDCOM.

En la importación, la biblioteca `parse-gedcom` interpreta el archivo de texto. A partir de su representación estructurada, el servicio reconstruye las personas y sus relaciones, crea un árbol para el usuario y persiste la información en MongoDB y GraphDB.

Para exportar, el servicio recupera la genealogía en JSON-LD y la transforma al formato GEDCOM, conservando la información de las personas y sus relaciones dentro de los límites del modelo implementado. El archivo resultante se puede descargar desde la interfaz.

<ol class="case-study-flow" aria-label="Proceso de importación de datos genealógicos">
  <li><strong>GEDCOM</strong><span>Archivo de origen</span></li>
  <li><strong>Interpretación</strong><span>Personas y familias</span></li>
  <li><strong>Modelo de dominio</strong><span>Nodos y relaciones</span></li>
  <li><strong>Persistencia</strong><span>MongoDB y GraphDB</span></li>
</ol>

JSON-LD complementa este intercambio como representación semántica de la genealogía. Al utilizar vocabularios e identificadores compartidos, permite expresar los datos de forma comprensible para otros sistemas.

El conversor GEDCOM cubre los datos y relaciones del modelo implementado, pero no pretende reproducir todas las posibilidades de la especificación. La exportación de familias con múltiples parejas y la preservación de todos los atributos son aspectos que requieren ampliar la implementación y sus pruebas.

## Autenticación y frontend

La autenticación se centraliza en el gateway. Durante el registro, las contraseñas se protegen mediante un hash con bcrypt; tras el inicio de sesión, se emite un token JWT que se almacena en una cookie HttpOnly. El gateway verifica el token y traslada la identidad del usuario al servicio correspondiente.

La autorización se comprueba en el backend. Por ejemplo, el servicio de genealogía verifica la propiedad de un árbol antes de recuperarlo o eliminarlo. La edición colaborativa y los roles diferenciados de administrador, editor o lector se plantearon como posibles ampliaciones, no como funcionalidades completadas.

El frontend se ha desarrollado como una SPA con **React, TypeScript y Vite**. React Router organiza las rutas; los contextos y hooks personalizados gestionan la sesión y la interacción con los árboles; y los servicios encapsulan las peticiones HTTP, el tratamiento de errores y el intercambio de datos con el gateway.

Tailwind CSS proporciona los estilos de los componentes reutilizables, como tarjetas, formularios, menús y paneles de información. Esta organización facilita que la lógica de visualización pueda evolucionar independientemente del resto de la interfaz.

## Despliegue y versionado

La validación original del trabajo se realizó de forma iterativa mediante pruebas funcionales desde el navegador y Postman, comprobando operaciones de creación y edición de árboles, persistencia, relaciones inferidas e intercambio de datos.

Para trasladar la aplicación a un entorno reproducible, cada componente dispone de su propio Dockerfile. Docker Compose define el frontend, el gateway, los dos microservicios, MongoDB, GraphDB y una interfaz administrativa de MongoDB para el entorno local.

El frontend, el gateway y los microservicios de usuarios y genealogía disponen de **versionado independiente**. Esto permite publicar y actualizar cada componente sin necesidad de asignar una versión común a toda la aplicación.

LineTree reúne en un mismo proyecto el diseño de un dominio, la persistencia en tecnologías diferentes, la comunicación distribuida, el desarrollo de algoritmos y la construcción de una interfaz funcional. Su carácter abierto permite continuar mejorando estas piezas y reutilizarlas en otros contextos.

## Tecnologías y librerías

<div class="case-study-table">

| Tecnología                            | Uso en el proyecto                                                                  |
| ------------------------------------- | ----------------------------------------------------------------------------------- |
| **TypeScript y Node.js**              | Lenguaje y entorno de ejecución del backend.                                        |
| **NestJS**                            | API Gateway, microservicios, inyección de dependencias, validación y RPC sobre TCP. |
| **MongoDB y Mongoose**                | Persistencia documental de usuarios, árboles y personas.                            |
| **GraphDB, RDF y SPARQL**             | Almacenamiento y consulta de relaciones semánticas mediante grafos nombrados.       |
| **JSON-LD y schema.org**              | Representación e intercambio de información genealógica estructurada.               |
| **GEDCOM y parse-gedcom**             | Interoperabilidad con archivos de otras aplicaciones genealógicas.                  |
| **React, Vite y React Router**        | Desarrollo, construcción y navegación de la aplicación web.                         |
| **D3.js y SVG**                       | Renderizado e interacción con el árbol genealógico.                                 |
| **Tailwind CSS**                      | Estilos y componentes visuales.                                                     |
| **JWT y bcrypt**                      | Autenticación y protección de contraseñas.                                          |
| **Docker y Docker Compose**           | Contenerización y composición del entorno.                                          |
| **GitHub Actions, ESLint y Prettier** | Automatización de validaciones, estilo de código y publicación de componentes.      |

</div>
