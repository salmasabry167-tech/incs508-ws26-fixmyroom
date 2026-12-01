# Software Requirements Specification

for

# FixMyRoom

**Version 1.0 approved**

**Prepared by `Hagar osama ,Maha gad, Salma sabry , Marwan moataz , Mariam hatem, Mohannd hany ,yassin mashaly`**

**`CampusLiving Berlin`**

**`29 November 2026 `**

Copyright © 1999 by Karl E. Wiegers. Permission is granted to use, modify, and distribute this document.

---

# Table of Contents

- Revision History
- 1. Introduction
  - 1.1 Purpose
  - 1.2 Document Conventions
  - 1.3 Intended Audience and Reading Suggestions
  - 1.4 Product Scope
  - 1.5 References
- 2. Overall Description
  - 2.1 Product Perspective
  - 2.2 Product Functions
  - 2.3 User Classes and Characteristics
  - 2.4 Operating Environment
  - 2.5 Design and Implementation Constraints
  - 2.6 User Documentation
  - 2.7 Assumptions and Dependencies
- 3. External Interface Requirements
  - 3.1 User Interfaces
  - 3.2 Hardware Interfaces
  - 3.3 Software Interfaces
  - 3.4 Communications Interfaces
- 4. System Features
  - 4.1 System Feature 1
  - 4.2 System Feature 2
  - 4.3 System Feature 3
  - 4.4 System Feature 4
  - 4.5 System Feature 5
  - 4.6 System feature 6
- 5. Other Nonfunctional Requirements
  - 5.1 Performance Requirements
  - 5.2 Safety Requirements
  - 5.3 Security Requirements
  - 5.4 Software Quality Attributes
  - 5.5 Business Rules
- 6. Other Requirements
- Appendix A: Glossary
- Appendix B: Analysis Models
- Appendix C: To Be Determined List

# Revision History

| Name | Date | Reason For Changes | Version |
|Team | 1 December 2026 | Added F6, removed F5, and updated requirements | 2.0 

# 1. Introduction

## 1.1 Purpose

The purpose of this document is to provide a detailed description of the FixMyRoom maintenance request management system. The document describes the system features, including reporting problems, assigning and scheduling work, tracking request status, closing requests, and handling emergency and urgent maintenance requests. It also describes the system interfaces, requirements, constraints, and how the system responds to different user actions. This document is intended for the stakeholders and developers of the system. This SRS document is being submitted to CampusLiving Berlin for approval.

## 1.2 Document Conventions

This document uses bold font for heading and subheading and the main sections follow a numbered structure and the stimulus/response sequences uses bullet points and each feature has a unique f1 to f6 and each functional requirement has unique identifier R01 to R20 and labelled as FR, NFR or C and [New], [modified], [deleted] and the features priorities are identified as High, Medium or Low and requirements follow the features priority

## 1.3 Intended Audience and Reading Suggestions

This SRS document should be read by Developers , project managers , testers ,stakeholders , residents and caretakers and head caretakers. This SRS document organized into the introduction then overall description ,  external interface requirements , system features and other requirements our suggested reading sequence for Developers is : Overall description , External interface requirements, System features and for Testers : System features and for the Project Manager : Purpose , Scope priorities and Requirements and  the Stakeholders Managers: Purpose, Overall description and System features and for the Residents and caretakers: the features related to their roles

## 1.4 Product Scope

FixMyRoom is a web-based maintenance request management system that's intended for CampusLiving Berlin it manages the maintenance requests in the student residence buildings it improves process by replacing email and paper-based reporting, reduce the lost and duplicate reports, make assignments and scheduling easier, allow residents to track their requests and help management to monitor maintenance performance and close the requests also our business goals 
- BG1: No maintenance request gets lost
- BG2: Urgent problems are fixed faster
- BG3: Residents know the status of their requests
- BG4: Management can measure how quickly requests are handled

## 1.5 References

Our refrence title is FixMyRoom maintance Requests for student Housing date is winter 2026 and the source is German internation university (GIU)

# 2. Overall Description

## 2.1 Product Perspective

CampusLiving Berlin  currently uses emails and paper forms to receive maintenance requests this causes requests to get lost , duplicated or remain unanswered FixMyRoom is a new software system that replaces the existing manual reporting process residents submit maintenance reports caretaker repair the problem external contractor handle larger jobs the housing office handles complaints and costs management receives reports and approves budgets and residents can flag their maintenance requests as urgent and the head caretaker review the requests and confirms its severity and priority and when a safety hazard is reported the system warns the residents and alerts the responsible staff

## 2.2 Product Functions
FixMyRoom includes five main functions:

-Reporting a Problem: Explain what residents can submit and where problems can occur.

-Assigning and Scheduling Work: Explain who assigns requests and schedules maintenance.

-Tracking Request Status: Explain how residents follow their requests.

-Closing Requests: Explain how repair details are recorded and how residents confirm the repair.

-Emergency and urgent maintenance: Explain how urgent problems be treated and solved 

## 2.3 User Classes and Characteristics
According to FixMyRoom there is many user classes as Residents : they report problems and track requests , Head caretaker : assign , prioritize and schedule work ,caretakers: make the maintenance repairs , External contractors : Handle larger maintenance jobs , Housing office: handle contracts , complaints and costs and management : review reports and approve budgets. primary users are : Residents , caretaker and head caretakers secondary ones are : external contractors and Housing office and Managements

## 2.4 Operating Environment

FixMyRoom is a web based system  could work on laptops, smartphones or computers its operating system is windows, macOS, Android or iOS its a web browser work on chrome and safari.

## 2.5 Design and Implementation Constraints
FixMyRoom has three constraints:
- Working Conditions: Caretakers need to access the system while working in different locations, such as basements and plant rooms.

- Personal Data: Developers must protect residents' personal information, such as email addresses and room details.

- Limited Budget: Developers must make the best use of the available financial resources when developing FixMyRoom.

## 2.6 User Documentation
FixMyRoom provides a PDF user guide that explains the main functions of the system for each user role:
Residents: How to submit and track maintenance requests.

Head Caretaker: How to assign, prioritize, and schedule work.

Caretakers: How to view assigned tasks and record repairs.

Management: How to receive escalated urgent requests

## 2.7 Assumptions and Dependencies
Assumptions:
The residents have access to the internet and a device to submit maintenance requests and residents provide correct information when reporting a problem also residents have valid email addresses to receive confirmation emails and caretaker and the head caretaker can access the system during their work and management will have access to escalated urgent requests

Dependencies: 
 Email service is needed to send confirmation and notification emails, and internet connection is needed to access the web- based system and database is needed to store maintenance requests, resident information and repair records and notifications is needed to reach the responsible staff

# 3. External Interface Requirements

## 3.1 User Interfaces
FixMyRoom will have a simple web interface that can be used by residents, caretakers, housing-office staff, and management.
Users will log in using their Google account or their university email and password , then the interface will show different options depending on the user's role. The system will provide pages for reporting maintenance problems, managing requests, tracking request status, closing requests, and urgent requests and safety alerts. It will use buttons, menus forms and messages and it will also show error messages which means that the interface is responsive. 


## 3.2 Hardware Interfaces
The system can be used or is compatible with desktops , laptops or even mobile phones. The users will access the system through a web browser and the device will send the inputs of the user to the system through a network connection and receive the correct information needed. System is simple and easy to use , no special hardware required. 

## 3.3 Software Interfaces
The system will use REACT for the frontend part , Node.js for the backend and PostgreSQL for the database. The frontend will communicate with the backend to send and receive information like maintenance requests , user information , assignments and schedules. The backend stores and receives system information from the database. Emails will be used to send notifications to users and system will use university email/password for authentication 

## 3.4 Communications Interfaces
The system will use HTTPS for communication between the user's device and the FixMyRoom system and will use REST for communication between the frontend and backend. System will use network communication to manage information like maintenance requests, assignments, status updates. The system will also support notifications to users when maintenance information is updated.




# 4. System Features

## 4.1 System Feature 1
Reporting a problem 

### 4.1.1 Description and Priority
This feature has a high priority as it states the problems and make the whole maintenance process easier, and residents will use this feature to report their maintenance issues and make sure their problems received by the housing office by a confirmation mail

### 4.1.2 Stimulus/Response Sequences
-Residents open the reporting form

-Residents fill the required information and submit the report

-System validate the infromation

-If information missing or invalid system display an error

-If there is a duplicate the system display a warning

-Residents can continue submitting regarding the warning

-System submit the report, generate reference number and display confirmation

-System sends confirmation email or inform the resident if sending failed

### 4.1.3 Functional Requirements
REQ-1:The resident should fill the email (first time use) building ,floor number room/shared area details ,problem description and optional photo(FR)

REQ-2:The system should check the first time resident's email and all mandatory fields if not complete show error and prevent submission and check the duplicate by comparing the information display possible duplicate warning before submission but all resident to continue(FR)

REQ-3:The system should show submission confirmation and reference number and confirmation mail with the refrence number if mail not sent inform the resident while keeping the report(FR)

## 4.2 System feature 2 
Assigning and scheduling work

### 4.2.1 Description and Priority
This feature has a high priority as it let the head caretaker assign the work to caretaker or external contractor and schedule the maintenance work it allow them also to prioritize the maintenance requests

### 4.1.2 Stimulus/Response Sequences
-The head caretaker view the maintenance requests and prioritizes them

-The system saves the assigned priority 

-The head caretaker assigns the requests to either a caretaker or external contractor

-The system saves and displays the assigned person 

-The head caretaker schedules the maintenance work

-The system displays the scheduled date and time

### 4.2.3 Functional Requirements
REQ-4: the system should allow the head caretaker to view and assign the maintenance requests to either a caretaker or external contractor (FR)

REQ-5:the system should allow the head caretaker to schedule the maintenance work date and time (FR)

REQ-6:the system should allow the head caretaker to prioritize the maintenance  requests(FR)


## 4.3 System Feature 3
Tracking Request Status

### 4.3.1 Description and Priority
This feature allows residents to view their current status of the maintenance requests they make and they also receive updates when the status is changed so it helps them stay updated about their requests. This feature has high priority 

### 4.3.2 Stimulus/Response Sequences
-The resident opens their maintenance requests.

-The system displays the resident's requests with their current statuses.

-The resident selects a specific maintenance request.

-The system displays the current status and progress of the selected request.

-When the status of a request changes , the system updates the request status and sends an update to the resident. 

### 4.3.3 Functional Requirements
REQ-7: The system should allow residents to view the current status of their maintenance requests. (FR) 

REQ-8: The system should display a status update or change to the resident within 10 seconds from when the actual status was changed. (NFR) 

REQ-9: The system should only give access to the maintenance request status to the resident who owns it. (NFR) 

## 4.4 System Feature 4
Closing Request

### 4.4.1 Description and Priority
This feature gives the caretaker ability to record the maintenance task that has been completed ,what was repaired, how long it took, and the caretaker's name.Then when the resident checks the repair they record weather the repair was fixed or not.If the repair is fixed the system closes the request, if it was not fixed the request remains open.
This feature has high priority.

### 4.4.2 Stimulus/Response Sequences

- Caretaker completes the repair

- Caretaker records the repair information.

- Resident is notified that the repair is complete.

- Resident checks the repair.

- Resident indicates whether the repair was fixed.

- If the repair was fixed, the system closes the request.

- If the repair was not fixed, the system keeps the request open.

### 4.4.3 Functional Requirements

REQ-10: As a Caretaker they should be able to record what exactly the repair was, how long it took to repair it and their name (the caretake who completed the job) after the repair is made. (FR)

REQ-11: As a resident i should be able to record on the system wether the repair was made or not. (FR)

REQ-12: If the resident confirms that the repair was done as a system they should close the request , If it was not fixed the request must remain open (FR)


## [deleted] 4.5 System Feature 5

### 4.5.1 Description and Priority

### 4.5.2 Stimulus/Response Sequences

### 4.5.3 Functional Requirements

[deleted] REQ-13: The system should let management create a report by choosing the report type, the time period, and optional filters like building or status. (FR)

[deleted] REQ-14: Each report should show how many requests were received, completed, and still open, the average repair time, and how many requests each caretaker or external contractor handled. (FR)

[deleted] REQ-15: The system should let management export the report as a PDF or Excel file. (FR)

## 4.6 System Feature 6
Emergency and Urgent Maintenance

### 4.6.1 Description and Priority
This feature has High priority because it helps staff identify emergencies and respond faster, especially when safety is involved. Residents flag urgent problems, the head caretaker reviews and confirms their urgency and the system notifies the responsible staff


### 4.6.2 Stimulus/Response Sequences
-The resident submits a maintenance request and flags it as urgent.

-The head caretaker reviews the request and confirms its priority and assigns it to a caretaker or contractor.

-The system notifies the assigned staff member and updates the resident.

-If the request is not reviewed within the defined time, the system sends a reminder and escalates it to housing management if necessary.

-If a safety hazard is reported, the system immediately displays a warning to the resident and alerts the responsible staff.
### 4.6.3 Functional Requirements

[new] REQ-16: The system should allow residents to choose whether the request is urgent or not (FR).

[new] REQ-17:The system should allow the head caretaker to view the urgent request confirm its severity and confirm its priority(FR).

[new] REQ-18:The system should apply different response-time targets to urgent requests based on their severity(NFR).

[new] REQ-19:if the head caretaker doesn't review the urgent request within 5 minutes the system sends a reminder if it remains unreviewed, the system escalates it to housing management(FR).

[new] REQ-20:The system should send alert to the responsible staff and send safety message to the residents after sending the safety hazard(FR).





# 5. Other Nonfunctional Requirements

## 5.1 Performance Requirements
- The system should respond to users within 5 seconds in normal operating times .

- The system should support around 100 users at the same time without affecting performance

## 5.2 Safety Requirements
- System should give residents a warning not to do the maintenance work themselves when there is a problem .

- Maintenance requests that involve safety hazards , the system will identify them to be handled appropriately.

## 5.3 Security Requirements
- System should authenticate users before giving access to the system functions and information

- System shall restrict access to certain parts of the system information to only the resident's authorized role .

- The system should protect resident's personal data from any unauthorized modification or access.  

## 5.4 Software Quality Attributes
Reliability: System will store maintenance information so that submitted requests are not lost .  

Usability: System will be clear and understandable for all residents , housing-office staff and management . 

Availability: System should be available to users when they need to use maintenance related features .  

Scalability: System should be capable of supporting the maintenance activities of the three buildings and their residents as their numbers increase. 

Maintainability: System should be structured so that changes to one part of the system does not affect the others. 


## 5.5 Business Rules
- Residents will be able to report maintenance problems in their rooms and shared areas.

- Caretakers should handle maintenance work assigned to them .

- Management shall be able to access information required to monitor maintenance performance and make decisions.

- Maintenance requests should follow a certain lifecycle from reporting from start to end. 

# 6. Other Requirements


## Appendix A: Glossary

FixMyRoom:
The maintenance request management system used by CampusLiving Berlin.

Maintenance Request:
A request made by a resident to report a maintenance problem.

Resident:
A student living in the residence who can report maintenance requests.

Caretaker:
A person responsible for maintenance work.

Head Caretaker:
The person who assigns, prioritizes, and schedules maintenance work.

External Contractor:
An external person or company that handles larger maintenance jobs.

Housing Office:
The office that handles complaints, contracts, and maintenance costs.

Management:
The people responsible for monitoring maintenance performance and approving budgets.

FR:
Functional Requirement, which describes what the system should do.

NFR:
Non-Functional Requirement, which describes a quality the system should have.

SRS:
Software Requirements Specification.

HTTPS:
A secure way of communicating between the user's device and the system.

REST:
A way for the frontend and backend to communicate with each other.

# Appendix B: Analysis Models

No analysis models are included in this version of the SRS.

# Appendix C: To Be Determined List

-The current process used by caretakers and external contractors.

-Who pays for different types of maintenance work.

-The supported languages of the system.

-Additional information about users and stakeholders. 

