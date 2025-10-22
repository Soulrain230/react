import {BrowserRouter, Routes, Route} from 'react-router-dom'
import AuthLayout  from './layout/AuthLayout'
// import RutaProtegida  from './layout/RutaProtegida'
import Login from './paginas/Login.jsx'


import { AuthProvider } from './context/AuthProvider'

function App() {

  return(
    <BrowserRouter>
        <AuthProvider>
                <Routes>
                    <Route path='/' element={<AuthLayout />}>
                        <Route index element={<Login/>}/>
                    </Route>
                    <Route path='/confirmar' >
                    </Route>

                    <Route path='/user' >
                        {/* <Route index element={<Inicio/>}/> */}
                        
                    </Route>
                </Routes>
        </AuthProvider>        
    </BrowserRouter>
  )
}

export default App;