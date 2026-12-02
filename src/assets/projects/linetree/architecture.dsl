workspace "LineTree" "Software architecture" {
    model {
        user = person "User" "A person who wants to create and explore their family history."
        linetree = softwareSystem "LineTree" {
            frontend = container "Web Application" "Single-page application that lets users create, edit and explore family trees interactively." "TypeScript and React" {
                tags "Web Application"
            }
            gateway = container "API Gateway" "Provides a REST API, authenticates users and delegates requests to the backend services." "TypeScript and NestJS" {
                tags "API Gateway"
            }
            users = container "Users" "Manages user registration and provides access to account information." "TypeScript and NestJS" {
                tags "Microservice"
            }
            genealogy = container "Genealogy" "Manages family trees and people, infers family relationships and imports and exports GEDCOM files." "TypeScript and NestJS" {
                tags "Microservice"
            }
            mongo = container "MongoDB" "Stores user accounts, family trees and personal information." "MongoDB Document Database" {
                tags "Database"
            }
            graph = container "GraphDB" "Stores family relationships as RDF graphs, isolated by family tree." "GraphDB RDF Triple Store" {
                tags "Database"
            }
        }
        user -> frontend "Manages family trees" "HTTPS"
        frontend -> gateway "Calls REST API" "HTTP/JSON"
        gateway -> users "Manages accounts" "RPC/TCP"
        gateway -> genealogy "Manages genealogies" "RPC/TCP"
        users -> mongo "Reads and writes users" "Mongoose"
        genealogy -> mongo "Reads and writes trees and people" "Mongoose"
        genealogy -> graph "Reads and writes relationships" "SPARQL"
    }
    views {
        container linetree "Containers" {
            title "LineTree - Container Diagram (C2)"
            include *
            // Manual layout (x,y): User 150,140; Web Application 850,190;
            // API Gateway 1550,190; Users 1200,740; Genealogy 1900,740;
            // MongoDB 1200,1290; GraphDB 1900,1290. Canvas 2600 x 1880.
        }
        properties {
            "structurizr.title" "false"
            "structurizr.metadata" "false"
            "structurizr.boundaryPadding" "50"
        }
        theme ../theme.json
    }
}
