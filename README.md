\# Salesforce CRUD Web Application



A full-stack web application that performs Create, Read, Update, and Delete (CRUD) operations on Salesforce standard objects through the Salesforce REST API.



\## Project Overview



This application allows users to authenticate with Salesforce using OAuth 2.0 and manage Salesforce records through a custom web interface without using the native Salesforce UI.



The application supports these Salesforce standard objects:



\- Account

\- Opportunity

\- Lead

\- Contact

\- Case



\## Features



\- Salesforce OAuth 2.0 authentication

\- Login through Salesforce

\- Central dropdown for selecting Salesforce objects

\- Dynamic display of Salesforce object fields

\- View Salesforce records

\- Create new records

\- Update existing records

\- Delete records

\- Pagination with 20 records per request

\- Infinite-scroll style loading of additional records

\- Error and success messages

\- Responsive React user interface



\## Technology Stack



\### Backend



\- Java

\- Spring Boot

\- Spring Web

\- Salesforce REST API

\- OAuth 2.0

\- Maven



\### Frontend



\- React

\- Vite

\- JavaScript

\- CSS



\## Salesforce Objects



The application works with:



1\. Account

2\. Opportunity

3\. Lead

4\. Contact

5\. Case



\## Architecture



The backend follows a layered Spring Boot architecture:



```text

React Frontend

&#x20;     |

&#x20;     v

REST Controllers

&#x20;     |

&#x20;     v

Service Layer

&#x20;     |

&#x20;     v

Salesforce REST API

&#x20;     |

&#x20;     v

Salesforce

