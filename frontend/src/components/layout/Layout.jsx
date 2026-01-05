import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';

function Layout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <div style={{ flexGrow: 1 }}>
        <Header />
        <main style={{ padding: '16px' }}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;
