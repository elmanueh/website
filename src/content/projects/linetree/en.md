---
title: 'LineTree'
description: 'A web application for managing and interactively visualising family trees, based on a microservices architecture that combines document persistence, semantic graphs and family relationship inference.'
tags:
  - 'NestJS'
  - 'React'
  - 'MongoDB'
  - 'GraphDB'
  - 'Microservices'
---

## Project origins

LineTree is a project I developed for my bachelor's thesis, titled “Interactive web application for creating, managing and visualising family trees”.

During the initial analysis, I explored several genealogy tools, including Gramps, FamilySearch, MyHeritage and Ancestry, paying particular attention to family relationship management and data portability. Many of the commercial platforms I examined were tied to proprietary models or paid features.

My aim was to develop a free, **open-source** alternative that would allow users to manage their family information without depending on a particular provider.

## Family tree management

Once registered, users can access a personal workspace where their family trees are displayed. From there, they can create new trees, view existing ones and delete them. They can also import GEDCOM files to continue working on an existing genealogy.

Each tree maintains its own set of people and relationships. Building a tree starts with an initial node, and new relatives can be added progressively, directly from the graphical representation.

<figure>

![LineTree's management dashboard showing several family trees and options to create and import trees.](../../../assets/projects/linetree/trees-dashboard.png)

<figcaption>Personal workspace for managing family trees, with options to create and import them.</figcaption>
</figure>

The editing screen brings together the interactive tree and a side panel displaying information about the selected person. Users can explore the family structure by zooming and panning, navigate to other branches and add relatives without leaving the context of the family tree.

<figure>

![LineTree's interactive editor showing a family tree spanning several generations and their family connections.](../../../assets/projects/linetree/tree-editor.png)

<figcaption>Interactive family tree view with navigation and selection of family members.</figcaption>
</figure>

Each person has a profile containing their personal information and relevant dates. This information is managed independently of family relationships, allowing it to be edited without changing the structure of the tree.

<figure>

![LineTree's side panel displaying the personal information, dates and places of a fictional person, along with editing options.](../../../assets/projects/linetree/person-detail.png)

<figcaption>Viewing and editing a person's information from the family tree's side panel.</figcaption>
</figure>

## Modelling family relationships

One of the first decisions in the project was to distinguish between the **storage model** and the **visualisation model**. Although we refer to family trees, the data structure does not necessarily fit a traditional tree: a person may have multiple descendants, more than one partner and connections to different family branches.

A hierarchical structure is suitable for displaying generations, but it imposes restrictions when modelling relationships between people. A directed graph, by contrast, allows each relationship to be represented independently, specifying both its direction and its meaning.

LineTree therefore uses three main concepts in its domain:

<div class="case-study-table">

| Entity       | Responsibility                                                       |
| ------------ | -------------------------------------------------------------------- |
| Tree         | Groups the nodes of a genealogy and defines its name and owner.      |
| Node         | Represents a person through an identifier and personal attributes.   |
| Relationship | Connects two nodes and specifies the relationship type and its tree. |

</div>

A parent, child or partner can be added from any node. These connections allow larger family structures to be built without explicitly storing every possible kinship term.

This separation also distinguishes business entities, persistence documents and data structures used by the interface.

## Architecture and persistence

To organise the backend, I chose **NestJS and TypeScript**, taking advantage of the framework's modular structure, dependency injection system and support for distributed services. The project is organised as a monorepo containing the backend applications and shared libraries for contracts and infrastructure.

<div class="case-study-table">

| Component | Responsibility                                                                                           |
| --------- | -------------------------------------------------------------------------------------------------------- |
| Frontend  | Web interface for managing accounts, trees and people, and displaying the family tree graphically.       |
| Gateway   | Entry-point REST API, authentication and communication with internal services.                           |
| Users     | User account management and persistence.                                                                 |
| Genealogy | Management of trees, people and relationships, relationship inference and exchange of genealogical data. |

</div>

The browser communicates with the gateway via HTTP and a REST API. Internally, the gateway uses RPC calls over TCP to communicate with the microservices. This separates the system's responsibilities without exposing the complexity of distributed communication to the client.

<figure>

![LineTree's architecture diagram showing the React frontend, NestJS API Gateway, Users and Genealogy services, MongoDB, GraphDB and communication protocols.](../../../assets/projects/linetree/architecture.png)

<figcaption>Container architecture: REST API calls to the gateway, RPC over TCP to the services, and document and semantic persistence.</figcaption>
</figure>

The internal organisation of the backend follows **Domain-Driven Design (DDD)** principles and the repository pattern. Entities represent domain concepts, services coordinate operations and persistence implementations translate these models into the corresponding storage technology. DTOs and NestJS validation mechanisms define the data accepted by the system.

Persistence combines two technologies:

- **MongoDB**, through Mongoose, stores users, trees and descriptive information about people. Its document model allows optional attributes to be managed without imposing a rigid relational structure.
- **GraphDB** stores genealogical relationships as RDF triples. Its model makes it possible to traverse relationships, construct subgraphs and express semantic queries about kinship.

The choice of two database engines reflects the different nature of the data. Not every domain element needs to be stored as a graph, and not every relationship benefits from being embedded in a document. The trade-off is that operations modifying people and relationships must coordinate both persistence sources.

## Semantic graphs

Family relationships are stored using RDF, a model that allows connections between entities to be represented with explicit meaning. LineTree uses the **schema.org** vocabulary to describe people and relationships, and SPARQL to query and modify graphs.

Each family tree has its own named graph in GraphDB, allowing its relationships to remain separate from those of other trees, even within the same repository.

When retrieving a genealogy, the backend combines the relationships stored in GraphDB with personal information from MongoDB and represents them in **JSON-LD**. This format preserves the meaning of genealogical information and facilitates its exchange with other systems.

## Inference engine

During development, I explored GraphDB's inference engine, but the relationships it generated did not retain the named graph context of each tree. To address this limitation, I developed a **custom inference engine** in the backend.

The engine applies kinship rules to relationships entered by the user to automatically infer new connections. For example, adding a parent generates the inverse child relationship, while adding a partner establishes the relationship in both directions.

The rules also allow more complex relationships to be inferred from existing connections, under the conditions defined in the model. New relationships are checked to avoid duplicates and added to the same graph, where they can trigger further inferences.

This means users do not need to enter every relationship manually, and the system keeps generated connections within the corresponding family tree.

## Interactive visualisation

The visualisation libraries I explored during development did not offer the flexibility needed to represent partners, descendants and different family branches while preserving their generational structure.

I therefore developed a custom algorithm that starts from a root node and positions people according to their relationships: partners are placed on the same level, while descendants are positioned in subsequent generations below them. **D3.js** renders the result using SVG and provides zooming, panning and node selection.

<figure>

![Main branch of the Morales Vega family, spanning several generations and showing people with different partners and their respective children.](../../../assets/projects/linetree/complex-tree-main.png)

<figcaption>Layout of multiple generations, partners and descendants in the main branch of a family tree.</figcaption>
</figure>

When a person has ancestors in another family branch, the interface displays an indicator that allows users to switch views and explore that branch without leaving the family tree.

<figure>

![Isabel Serrano Martín's family branch, accessible from the main branch of the Morales Vega family.](../../../assets/projects/linetree/complex-tree-branch.png)

<figcaption>View of a secondary branch within the same genealogy.</figcaption>
</figure>

Separating position calculation from rendering allows the graphical representation to evolve independently.

## Interoperability

Data portability was one of the central requirements of my bachelor's thesis. To address it, LineTree supports importing and exporting **GEDCOM**, a structured text format widely used by genealogy tools.

Rather than relying on a library to handle the entire process, I implemented an exchange service that transforms data between the application's own model and the structure of the GEDCOM format.

During import, the `parse-gedcom` library parses the text file. From its structured representation, the service reconstructs people and their relationships, creates a tree for the user and persists the information in MongoDB and GraphDB.

To export a tree, the service retrieves the genealogy in JSON-LD and transforms it into GEDCOM, preserving information about people and their relationships within the limits of the implemented model. The resulting file can be downloaded from the interface.

<ol class="case-study-flow" aria-label="Genealogical data import process">
  <li><strong>GEDCOM</strong><span>Source file</span></li>
  <li><strong>Parsing</strong><span>People and families</span></li>
  <li><strong>Domain model</strong><span>Nodes and relationships</span></li>
  <li><strong>Persistence</strong><span>MongoDB and GraphDB</span></li>
</ol>

JSON-LD complements this exchange as a semantic representation of the genealogy. By using shared vocabularies and identifiers, it allows data to be expressed in a way that other systems can understand.

The GEDCOM converter covers the data and relationships of the implemented model, but it is not intended to reproduce every possibility offered by the specification. Exporting families with multiple partners and preserving all attributes are areas that require further implementation and testing.

## Authentication and frontend

Authentication is centralised in the gateway. During registration, passwords are hashed with bcrypt; after login, a JWT is issued and stored in an HttpOnly cookie. The gateway verifies the token and forwards the user's identity to the appropriate service.

Authorisation is checked in the backend. For example, the genealogy service verifies ownership of a tree before retrieving or deleting it. Collaborative editing and separate administrator, editor or reader roles were considered as potential extensions, rather than completed features.

The frontend was developed as an SPA with **React, TypeScript and Vite**. React Router organises routes; contexts and custom hooks manage the session and interaction with family trees; and services encapsulate HTTP requests, error handling and data exchange with the gateway.

Tailwind CSS provides styles for reusable components such as cards, forms, menus and information panels. This organisation allows the visualisation logic to evolve independently of the rest of the interface.

## Deployment and versioning

The original validation of the project was carried out iteratively through functional tests in the browser and Postman, checking tree creation and editing, persistence, inferred relationships and data exchange.

To make the application reproducible, each component has its own Dockerfile. Docker Compose defines the frontend, gateway, two microservices, MongoDB, GraphDB and a MongoDB administration interface for the local environment.

The frontend, gateway, Users and Genealogy microservices are **versioned independently**. This allows each component to be released and updated without assigning a common version to the entire application.

LineTree brings together domain design, persistence across different technologies, distributed communication, algorithm development and the creation of a functional interface. Its open-source nature makes it possible to continue improving these parts and reuse them in other contexts.

## Technologies and libraries

<div class="case-study-table">

| Technology                              | Use in the project                                                             |
| --------------------------------------- | ------------------------------------------------------------------------------ |
| **TypeScript and Node.js**              | Backend language and runtime environment.                                      |
| **NestJS**                              | API Gateway, microservices, dependency injection, validation and RPC over TCP. |
| **MongoDB and Mongoose**                | Document persistence for users, trees and people.                              |
| **GraphDB, RDF and SPARQL**             | Storage and querying of semantic relationships using named graphs.             |
| **JSON-LD and schema.org**              | Representation and exchange of structured genealogical information.            |
| **GEDCOM and parse-gedcom**             | Interoperability with files from other genealogy applications.                 |
| **React, Vite and React Router**        | Web application development, build process and navigation.                     |
| **D3.js and SVG**                       | Family tree rendering and interaction.                                         |
| **Tailwind CSS**                        | Styling and visual components.                                                 |
| **JWT and bcrypt**                      | Authentication and password protection.                                        |
| **Docker and Docker Compose**           | Containerisation and environment composition.                                  |
| **GitHub Actions, ESLint and Prettier** | Automated validation, code style and component releases.                       |

</div>
