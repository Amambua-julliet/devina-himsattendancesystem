"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

export default function UseCaseDiagram() {
  const downloadDiagram = () => {
    // In a real implementation, this would export the diagram
    alert("Diagram download functionality would be implemented here")
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-blue-900">Use Case Diagram</CardTitle>
              <CardDescription className="text-blue-700">
                AttendanceHub System - User Interactions and System Boundaries
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={downloadDiagram}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="w-full overflow-x-auto">
            <div className="min-w-[800px]">
              <div className="mermaid-container">
                <pre className="mermaid">
                  {`graph TB
    %% Actors
    Admin[👤 Administrator]
    Teacher[👩‍🏫 Teacher]
    Monitor[👨‍💼 Attendance Monitor]
    Delegate[👨‍🎓 Class Delegate]
    Student[👨‍🎓 Student]
    
    %% System Boundary
    subgraph AttendanceHub["🏫 AttendanceHub System"]
        %% Authentication Use Cases
        subgraph Auth["🔐 Authentication"]
            UC1[Login to System]
            UC2[Register Account]
            UC3[Reset Password]
            UC4[Logout]
        end
        
        %% Admin Use Cases
        subgraph AdminUC["👑 Administrative Functions"]
            UC5[Manage Schools]
            UC6[Manage Departments]
            UC7[Register Teachers]
            UC8[Register Students]
            UC9[Manage Semesters]
            UC10[View System Analytics]
            UC11[Generate Reports]
            UC12[Manage User Accounts]
        end
        
        %% Teacher Use Cases
        subgraph TeacherUC["👩‍🏫 Teacher Functions"]
            UC13[View Course Schedule]
            UC14[Take Student Attendance]
            UC15[View Attendance History]
            UC16[Generate Class Reports]
            UC17[Manage Course Information]
        end
        
        %% Monitor Use Cases
        subgraph MonitorUC["👨‍💼 Monitor Functions"]
            UC18[Monitor Live Sessions]
            UC19[Override Attendance Taking]
            UC20[Pause/Resume Sessions]
            UC21[View Real-time Analytics]
            UC22[Generate Monitoring Reports]
            UC23[Control Session Access]
        end
        
        %% Delegate Use Cases
        subgraph DelegateUC["👨‍🎓 Delegate Functions"]
            UC24[Mark Teacher Attendance]
            UC25[View Class Schedule]
            UC26[View Teacher Attendance History]
            UC27[Submit Attendance Reports]
        end
        
        %% Student Use Cases
        subgraph StudentUC["👨‍🎓 Student Functions"]
            UC28[View Personal Attendance]
            UC29[Check Class Schedule]
            UC30[View Attendance Statistics]
        end
        
        %% System Use Cases
        subgraph SystemUC["⚙️ System Functions"]
            UC31[Send Notifications]
            UC32[Validate Time Constraints]
            UC33[Backup Data]
            UC34[Sync with External Systems]
        end
    end
    
    %% Actor-Use Case Relationships
    
    %% Admin Relationships
    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC5
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12
    
    %% Teacher Relationships
    Teacher --> UC1
    Teacher --> UC2
    Teacher --> UC3
    Teacher --> UC4
    Teacher --> UC13
    Teacher --> UC14
    Teacher --> UC15
    Teacher --> UC16
    Teacher --> UC17
    
    %% Monitor Relationships
    Monitor --> UC1
    Monitor --> UC2
    Monitor --> UC3
    Monitor --> UC4
    Monitor --> UC18
    Monitor --> UC19
    Monitor --> UC20
    Monitor --> UC21
    Monitor --> UC22
    Monitor --> UC23
    Monitor --> UC14
    
    %% Delegate Relationships
    Delegate --> UC1
    Delegate --> UC2
    Delegate --> UC3
    Delegate --> UC4
    Delegate --> UC24
    Delegate --> UC25
    Delegate --> UC26
    Delegate --> UC27
    
    %% Student Relationships
    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4
    Student --> UC28
    Student --> UC29
    Student --> UC30
    
    %% Include Relationships
    UC14 -.->|includes| UC32
    UC24 -.->|includes| UC32
    UC19 -.->|includes| UC32
    UC11 -.->|includes| UC10
    UC22 -.->|includes| UC21
    UC16 -.->|includes| UC15
    
    %% Extend Relationships
    UC31 -.->|extends| UC14
    UC31 -.->|extends| UC24
    UC33 -.->|extends| UC11
    UC34 -.->|extends| UC10
    
    %% Styling
    classDef actor fill:#e1f5fe,stroke:#01579b,stroke-width:2px,color:#000
    classDef usecase fill:#f3e5f5,stroke:#4a148c,stroke-width:1px,color:#000
    classDef system fill:#e8f5e8,stroke:#1b5e20,stroke-width:2px,color:#000
    classDef admin fill:#fff3e0,stroke:#e65100,stroke-width:1px,color:#000
    classDef teacher fill:#f1f8e9,stroke:#33691e,stroke-width:1px,color:#000
    classDef monitor fill:#e0f2f1,stroke:#00695c,stroke-width:1px,color:#000
    classDef delegate fill:#e8eaf6,stroke:#283593,stroke-width:1px,color:#000
    classDef student fill:#fce4ec,stroke:#ad1457,stroke-width:1px,color:#000
    classDef auth fill:#fff8e1,stroke:#f57f17,stroke-width:1px,color:#000
    
    class Admin,Teacher,Monitor,Delegate,Student actor
    class AttendanceHub system
    class UC1,UC2,UC3,UC4 auth
    class UC5,UC6,UC7,UC8,UC9,UC10,UC11,UC12 admin
    class UC13,UC14,UC15,UC16,UC17 teacher
    class UC18,UC19,UC20,UC21,UC22,UC23 monitor
    class UC24,UC25,UC26,UC27 delegate
    class UC28,UC29,UC30 student
    class UC31,UC32,UC33,UC34 usecase`}
                </pre>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Use Case Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-lg border-blue-100">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
            <CardTitle className="text-blue-900">Primary Actors</CardTitle>
            <CardDescription className="text-blue-700">Main users of the system</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="text-orange-600 font-semibold">A</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Administrator</h4>
                  <p className="text-sm text-gray-600">
                    Manages the entire system, creates schools, departments, registers users, and oversees all
                    operations.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-semibold">T</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Teacher</h4>
                  <p className="text-sm text-gray-600">
                    Takes student attendance during scheduled class periods and manages course-related activities.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                  <span className="text-teal-600 font-semibold">M</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Attendance Monitor</h4>
                  <p className="text-sm text-gray-600">
                    Monitors all attendance activities, can override sessions, and provides real-time oversight.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 font-semibold">D</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Class Delegate</h4>
                  <p className="text-sm text-gray-600">
                    Marks teacher attendance during class periods and assists with class management tasks.
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                  <span className="text-pink-600 font-semibold">S</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Student</h4>
                  <p className="text-sm text-gray-600">
                    Views personal attendance records, class schedules, and attendance statistics.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
            <CardTitle className="text-blue-900">Key Relationships</CardTitle>
            <CardDescription className="text-blue-700">Important system interactions</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Include Relationships</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Take Attendance includes Time Validation</li>
                  <li>• Mark Teacher Attendance includes Time Validation</li>
                  <li>• Override Attendance includes Time Validation</li>
                  <li>• Generate Reports includes View Analytics</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Extend Relationships</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Send Notifications extends Take Attendance</li>
                  <li>• Send Notifications extends Mark Teacher Attendance</li>
                  <li>• Backup Data extends Generate Reports</li>
                  <li>• Sync External Systems extends View Analytics</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Time Constraints</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Attendance can only be taken during scheduled periods</li>
                  <li>• Teacher attendance marking is time-restricted</li>
                  <li>• Monitor can override time constraints</li>
                  <li>• System validates all time-based operations</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Use Case Categories */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">Use Case Categories</CardTitle>
          <CardDescription className="text-blue-700">Functional groupings of system capabilities</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-orange-600">Administrative Functions</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Manage Schools & Departments</li>
                <li>• Register Teachers & Students</li>
                <li>• Manage Semesters</li>
                <li>• System Analytics & Reports</li>
                <li>• User Account Management</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-green-600">Attendance Management</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Take Student Attendance</li>
                <li>• Mark Teacher Attendance</li>
                <li>• Monitor Live Sessions</li>
                <li>• Override Attendance Control</li>
                <li>• Time-based Validation</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-blue-600">Reporting & Analytics</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• View Attendance History</li>
                <li>• Generate Class Reports</li>
                <li>• Real-time Analytics</li>
                <li>• Personal Attendance Stats</li>
                <li>• System Monitoring</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
