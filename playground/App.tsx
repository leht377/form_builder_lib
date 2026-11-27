import '../src/index.css'
import { useState } from 'react'
import { DynamicForm, FormEditor } from '../src'

function App() {
  const [curr, setCurr] = useState('60')
  const handleCreateNewVersion = async () => {
    setCurr((prev) => String(Number(prev) + 1))
  }
  return (
    <>
      <pre style={{ padding: '0.5rem 1rem', margin: 0 }}>{curr}</pre>
      <div style={{ minHeight: '100vh', width: '100%', padding: '2rem 1rem', overflowX: 'hidden' }}>
        <FormEditor id={curr} handleCreateNewVersion={handleCreateNewVersion} />
      </div>
      <div style={{ minHeight: '100vh', width: '100%', padding: '2rem 1rem', overflowX: 'hidden' }}>
        <DynamicForm formId={curr} formResponseId='1459' />
      </div>
    </>
  )
}

export default App
