export const samples = [
  {
    "trace": "Uncaught TypeError: Cannot read properties of undefined (reading 'map')\n    at UserList (src/components/UserList.jsx:14:22)\n    at renderWithHooks (react-dom.development.js:15486:18)\n  > 14 |   return <ul>{users.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;\n       |                     ^\n    at mountIndeterminateComponent (react-dom.development.js:20098:13)\n    at beginWork (react-dom.development.js:21587:16)\n    at HTMLUnknownElement.callCallback (react-dom.development.js:4164:14)\n    at Object.invokeGuardedCallbackDev (react-dom.development.js:4213:16)\n    at invokeGuardedCallback (react-dom.development.js:4277:31)\n    at beginWork$1 (react-dom.development.js:27451:7)\n    at performUnitOfWork (react-dom.development.js:26557:12)",
    "code": "import { useEffect, useState } from 'react';\n\nexport function UserList() {\n  const [users, setUsers] = useState();\n  useEffect(() => {\n    fetch('/api/users').then(r => r.json()).then(setUsers);\n  }, []);\n  return <ul>{users.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;\n}\n\n// Crashes on mount before fetch resolves\nexport default UserList;",
    "context": "Rendering a list of users fetched from /api/users on initial mount",
    "language": "react"
  },
  {
    "trace": "Blocked by CORS policy: Missing Access-Control-Allow-Origin",
    "code": "",
    "context": "Calling our Express API from the local Vite dev server",
    "language": "typescript"
  },
  {
    "trace": "Error: Hydration failed because the initial UI does not match\n  what was rendered on the server.\nWarning: Expected server HTML to contain a matching <span> in <div>.\n    at Timestamp (src/components/Timestamp.tsx:9:10)",
    "code": "export function Timestamp({ ts }: { ts: number }) {\n  return <span>{new Date(ts).toLocaleTimeString()}</span>;\n}",
    "context": "Displaying formatted local timestamp inside a Next.js server-rendered component",
    "language": "react"
  }
];
