import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Logo from '../atoms/Logo.jsx';

function NavBar({ cantidad }) {
  const { user, logout, isAdmin } = useAuth();

  return (
    <Navbar bg="dark" variant="dark" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/" aria-label="Kembang, ir al inicio">
          <Logo tamano="md" variante="oscuro" />
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Inicio</Nav.Link>
            <Nav.Link as={Link} to="/products">Productos</Nav.Link>
            <Nav.Link as={Link} to="/sales">Ofertas</Nav.Link>
            {isAdmin && <Nav.Link as={Link} to="/admin">Administrar</Nav.Link>}
          </Nav>

          <Nav>
            {user ? (
              <>
                <Navbar.Text className="me-3">{user.nombre}</Navbar.Text>
                <Nav.Link onClick={logout}>Cerrar sesión</Nav.Link>
              </>
            ) : (
              <Nav.Link as={Link} to="/login">Iniciar sesión</Nav.Link>
            )}
            <Nav.Link as={Link} to="/register">Registrar</Nav.Link>
            <Nav.Link as={Link} to="/cart">Carrito ({cantidad})</Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}

export default NavBar;