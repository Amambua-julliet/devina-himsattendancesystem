"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

export default function UseCaseDiagram() {
  const handleDownload = () => {
    // Create SVG content for download
    const svgContent = document.querySelector(".mermaid svg")?.outerHTML
    if (svgContent) {
      const blob = new Blob([svgContent], { type: "image/svg+xml" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = "attendance-system-use-case-diagram.svg"
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold text-blue-800">Use Case Diagram</CardTitle>
            <CardDescription>Complete system functionality and user interactions for AttendanceHub</CardDescription>
          </div>
          <Button onClick={handleDownload} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Download SVG
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full overflow-x-auto">
          <div className="mermaid min-w-[800px]">
            {`
graph TB
    %% Actors
    Admin[👑 Administrator]
    Teacher[👩‍🏫 Teacher]
    Monitor[👨‍💼 Attendance Monitor]
    Delegate[👨‍🎓 Class Delegate]
    Student[👨‍🎓 Student]

    %% System Boundary
    subgraph AttendanceHub["🎓 AttendanceHub System"]
        %% Authentication Use Cases
        subgraph Auth["🔐 Authentication"]
            Login[Login to System]
            Register[Register Account]
            ResetPassword[Reset Password]
            Logout[Logout]
        end

        %% Administrative Use Cases
        subgraph AdminFunctions["👑 Administrative Functions"]
            ManageUsers[Manage User Accounts]
            ApproveUsers[Approve New Users]
            ManageSchools[Manage Schools]
            ManageDepartments[Manage Departments]
            ViewAnalytics[View System Analytics]
            GenerateReports[Generate System Reports]
            ConfigureSystem[Configure System Settings]
        end

        %% Teacher Use Cases
        subgraph TeacherFunctions["👩‍🏫 Teacher Functions"]
            ManageCourses[Manage Courses]
            TakeAttendance[Take Student Attendance]
            ViewStudentAttendance[View Student Attendance]
            GenerateAttendanceReports[Generate Attendance Reports]
            ManageStudents[Manage Student Lists]
        end

        %% Monitor Use Cases
        subgraph MonitorFunctions["👨‍💼 Monitor Functions"]
            MonitorAttendance[Monitor Live Attendance]
            ViewAllAttendance[View All Attendance Records]
            OverrideAttendance[Override Attendance Records]
            ManageAttendanceSessions[Manage Attendance Sessions]
            GenerateMonitorReports[Generate Monitor Reports]
        end

        %% Delegate Use Cases
        subgraph DelegateFunctions["👨‍🎓 Delegate Functions"]
            MarkTeacherAttendance[Mark Teacher Attendance]
            ViewClassSchedule[View Class Schedule]
            ManageClassInfo[Manage Class Information]
            AssistAttendance[Assist with Attendance Taking]
        end

        %% Student Use Cases
        subgraph StudentFunctions["👨‍🎓 Student Functions"]
            ViewOwnAttendance[View Own Attendance]
            ViewSchedule[View Class Schedule]
            UpdateProfile[Update Personal Profile]
        end

        %% System Functions
        subgraph SystemFunctions["⚙️ System Functions"]
            ValidateTime[Validate Time Constraints]
            SendNotifications[Send Notifications]
            BackupData[Backup System Data]
            AuditLogs[Maintain Audit Logs]
        end
    end

    %% Actor Connections
    Admin --> Login
    Admin --> ManageUsers
    Admin --> ApproveUsers
    Admin --> ManageSchools
    Admin --> ManageDepartments
    Admin --> ViewAnalytics
    Admin --> GenerateReports
    Admin --> ConfigureSystem

    Teacher --> Login
    Teacher --> Register
    Teacher --> ManageCourses
    Teacher --> TakeAttendance
    Teacher --> ViewStudentAttendance
    Teacher --> GenerateAttendanceReports
    Teacher --> ManageStudents

    Monitor --> Login
    Monitor --> Register
    Monitor --> MonitorAttendance
    Monitor --> ViewAllAttendance
    Monitor --> OverrideAttendance
    Monitor --> ManageAttendanceSessions
    Monitor --> GenerateMonitorReports

    Delegate --> Login
    Delegate --> Register
    Delegate --> MarkTeacherAttendance
    Delegate --> ViewClassSchedule
    Delegate --> ManageClassInfo
    Delegate --> AssistAttendance

    Student --> Login
    Student --> ViewOwnAttendance
    Student --> ViewSchedule
    Student --> UpdateProfile

    %% Include Relationships
    TakeAttendance -.->|includes| ValidateTime
    MarkTeacherAttendance -.->|includes| ValidateTime
    OverrideAttendance -.->|includes| ValidateTime

    %% Extend Relationships
    Login -.->|extends| SendNotifications
    TakeAttendance -.->|extends| SendNotifications
    ApproveUsers -.->|extends| SendNotifications
    GenerateReports -.->|extends| BackupData
    ManageUsers -.->|extends| AuditLogs

    %% Styling
    classDef actorStyle fill:#e1f5fe,stroke:#01579b,stroke-width:2px,color:#000
    classDef systemStyle fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef authStyle fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef adminStyle fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef teacherStyle fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    classDef monitorStyle fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    classDef delegateStyle fill:#f1f8e9,stroke:#558b2f,stroke-width:2px
    classDef studentStyle fill:#fff8e1,stroke:#f57f17,stroke-width:2px
    classDef systemFuncStyle fill:#fafafa,stroke:#424242,stroke-width:2px

    class Admin,Teacher,Monitor,Delegate,Student actorStyle
    class AttendanceHub systemStyle
    class Auth authStyle
    class AdminFunctions adminStyle
    class TeacherFunctions teacherStyle
    class MonitorFunctions monitorStyle
    class DelegateFunctions delegateStyle
    class StudentFunctions studentStyle
    class SystemFunctions systemFuncStyle
            `}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="p-3 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">👑 Administrator</h4>
              <p className="text-blue-700">
                Full system access with user management, school configuration, and analytics capabilities.
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">👩‍🏫 Teacher</h4>
              <p className="text-green-700">
                Manages courses, takes student attendance, and generates attendance reports.
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-2">👨‍💼 Attendance Monitor</h4>
              <p className="text-purple-700">
                Oversees all attendance activities with monitoring and override capabilities.
              </p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <h4 className="font-semibold text-orange-800 mb-2">👨‍🎓 Class Delegate</h4>
              <p className="text-orange-700">Marks teacher attendance and assists with class management activities.</p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <h4 className="font-semibold text-yellow-800 mb-2">👨‍🎓 Student</h4>
              <p className="text-yellow-700">Views personal attendance records and class schedules.</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <h4 className="font-semibold text-gray-800 mb-2">⚙️ System Functions</h4>
              <p className="text-gray-700">
                Automated processes including time validation, notifications, and data backup.
              </p>
            </div>
          </div>

          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">🔗 Key Relationships</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>
                <strong>Include:</strong> Time validation is included in all attendance operations
              </li>
              <li>
                <strong>Extend:</strong> Notifications extend login and attendance operations
              </li>
              <li>
                <strong>Extend:</strong> Audit logs extend user management operations
              </li>
              <li>
                <strong>Extend:</strong> Data backup extends report generation
              </li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
