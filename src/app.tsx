import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'

import IndexPage from '@/pages/Index'
import Dashboard from '@/pages/Dashboard'
import ObjectDetail from '@/pages/ObjectDetail'
import NotFound from '@/pages/NotFound'
// import Landing from '@/pages/Landing'

export default function App() {
	return (
		<BrowserRouter> 
			<Routes>
				<Route path="/" element={<IndexPage />} />
				{/* <Route path="/landing" element={<Landing />} /> */}
				<Route path="/dashboard" element={<Dashboard />} />
				<Route path="/object/:id" element={<ObjectDetail />} />
				<Route path="*" element={<NotFound />} />
			</Routes>
		</BrowserRouter>
	)
}
