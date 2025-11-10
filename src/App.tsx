
import React from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import CarsView from './features/cars/CarsView';
import WinnersView from './features/winners/WinnersView';

const App: React.FC = () => (
  <div style={{ padding: 20 }}>
    <nav style={{ marginBottom: 12 }}>
      <NavLink to="/garage" style={({ isActive }) => ({ marginRight: 12, fontWeight: isActive ? 'bold' : 'normal' })}>
        Garage
      </NavLink>
      <NavLink to="/winners" style={({ isActive }) => ({ fontWeight: isActive ? 'bold' : 'normal' })}>
        Winners
      </NavLink>
    </nav>
    <Routes>
      <Route path="/" element={<CarsView />} />
      <Route path="/garage" element={<CarsView />} />
      <Route path="/winners" element={<WinnersView />} />
    </Routes>
  </div>
);

export default App;
