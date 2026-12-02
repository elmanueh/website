workspace "SolidarianID" "Software architecture" {
    model {
        properties {
            "structurizr.groupSeparator" "/"
        }
        member = person "Registered User" "Uses the platform to discover initiatives and take part in solidarity actions."
        communityAdmin = person "Community Administrator" "Manages a community and proposes causes and actions."
        administrator = person "Administrator" "Reviews proposals and manages platform administration."
        frontend = element "Web Application" "TypeScript and Next.js" "Web application for exploring initiatives, participating and tracking proposals." {
            tags "Web Application,Next.js"
        }
        proxy = element "Reverse Proxy" "Nginx" "Routes API and administration requests to the appropriate backend application." {
            tags "API Gateway,Nginx"
        }
        kafka = element "Apache Kafka" "Apache Kafka" "Enables asynchronous communication between the microservices and the administration application." {
            tags "Message Broker,Kafka"
        }
        main = softwareSystem "SolidarianID Main Application" {
            group "Users Microservice" {
                users = container "User Service" "Manages user identity, authentication, profiles and preferences." "TypeScript and NestJS" {
                    tags "Microservice,NestJS"
                }
                events = container "User Event Store" "Stores user event streams for reconstructing aggregate state." "KurrentDB Event Store" {
                    tags "Database,KurrentDB"
                }
                userDb = container "Users Database" "Stores user projections, processing checkpoints and refresh sessions." "PostgreSQL Relational Database" {
                    tags "Database,PostgreSQL"
                }
            }
            group "Communities Microservice" {
                communities = container "Communities Service" "Manages communities, causes, actions, participation and approval requests." "TypeScript and NestJS" {
                    tags "Microservice,NestJS"
                }
                communityDb = container "Communities Database" "Stores communities, initiatives, memberships and participation." "PostgreSQL Relational Database" {
                    tags "Database,PostgreSQL"
                }
            }
        }
        administration = softwareSystem "SolidarianID Administration Application" {
            admin = container "Admin Monolith" "Provides the administration panel for reviewing proposals, statistics and reports." "TypeScript, NestJS and Handlebars" {
                tags "Monolith,NestJS"
            }
            adminDb = container "Admin Database" "Stores administration data, proposals and user representations." "MongoDB Document Database" {
                tags "Database,MongoDB"
            }
        }
        member -> frontend "Explores and participates" "HTTPS"
        communityAdmin -> frontend "Manages community initiatives" "HTTPS"
        administrator -> proxy "Accesses administration" "HTTPS"
        frontend -> proxy "Calls REST and GraphQL APIs" "HTTP and WebSocket"
        proxy -> users "Routes identity requests" "HTTP/REST"
        proxy -> communities "Routes community requests" "HTTP and WebSocket"
        proxy -> admin "Routes administration requests" "HTTP"
        users -> events "Appends and reads events" "gRPC"
        users -> userDb "Reads and writes projections and sessions" "SQL"
        communities -> communityDb "Reads and writes community data" "SQL"
        admin -> adminDb "Reads and writes administration data" "MongoDB Wire Protocol"
        users -> kafka "Publishes user events" "Kafka Protocol"
        communities -> kafka "Publishes and consumes events" "Kafka Protocol"
        admin -> kafka "Publishes and consumes events" "Kafka Protocol"
    }
    views {
        container main "Containers" {
            title "SolidarianID - Container Diagram (C2)"
            include member communityAdmin administrator frontend proxy users events userDb communities communityDb kafka admin adminDb
            // Manual layout (x,y): Registered User 150,100; Community Administrator 850,100; Administrator 1650,100;
            // Web Application 500,700; Reverse Proxy 1650,700;
            // User Service 500,1300; Communities Service 1650,1300; Admin Monolith 2750,1300;
            // User Event Store 150,1900; Users Database 850,1900; Communities Database 1650,1900;
            // Admin Database 2750,1900; Apache Kafka 1650,2500. Canvas 3600 x 3100.
            // Manual relationship vertices (x,y):
            // User Service -> Apache Kafka: 1475,1680; 1475,2650.
            // Communities Service -> Apache Kafka: 2270,1680; 2270,2600.
            // Admin Monolith -> Apache Kafka: 2490,1680; 2490,2830; 1875,2830.
        }
        properties {
            "structurizr.title" "false"
            "structurizr.metadata" "false"
            "structurizr.boundaryPadding" "50"
        }
        theme ../theme.json
    }
}