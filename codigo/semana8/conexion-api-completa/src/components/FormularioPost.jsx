import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function FormularioPost() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    title: '',
    body: '',
    userId: 1
  });
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  // Cargar datos del post si estamos editando
  useEffect(() => {
    if (isEditing) {
      const cargarPost = async () => {
        try {
          setCargando(true);
          const respuesta = await fetch(`/api/posts/${id}`);
          if (!respuesta.ok) {
            throw new Error('Error al cargar el post');
          }
          const datos = await respuesta.json();
          setFormData({
            title: datos.title,
            body: datos.body,
            userId: datos.userId
          });
        } catch (err) {
          setError(err.message);
        } finally {
          setCargando(false);
        }
      };
      cargarPost();
    }
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // FUNCIÓN MODIFICADA: ACEPTA 'action' para controlar la navegación
  const manejarEnvio = async (e, action) => { 
    e.preventDefault();
    
    const url = isEditing 
      ? `/api/posts/${id}` 
      : '/api/posts'; // Endpoint para crear
    const method = isEditing ? 'PUT' : 'POST';

    try {
      setCargando(true);
      const respuesta = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!respuesta.ok) {
        throw new Error(`Error al ${isEditing ? 'actualizar' : 'crear'} el post`);
      }

      const datos = await respuesta.json();
      console.log(`Post ${isEditing ? 'actualizado' : 'creado'}:`, datos);
      
      // LÓGICA DE NAVEGACIÓN BASADA EN EL BOTÓN PRESIONADO
      if (action === 'back') {
        // Opción: "Actualizar y Regresar a Listado" (o "Crear")
        navigate('/');
      } else if (action === 'continue') {
        // Opción: "Actualizar y Continuar Editando"
        // Opcional: podrías poner aquí un mensaje de confirmación (toast)
        console.log("Post actualizado. Continuando edición."); 
      }
      
    } catch (error) {
      console.error('Error:', error);
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  if (cargando && isEditing) {
    return (
      <div className="cargando">
        <div className="spinner"></div>
        <p>Cargando post...</p>
      </div>
    );
  }

  return (
    <div className="formulario-container">
      <h2>{isEditing ? 'Editar Post' : 'Crear Nuevo Post'}</h2>
      
      {error && (
        <div className="error">
          <p>❌ {error}</p>
        </div>
      )}

      {/* Se usa una función anónima en onSubmit para evitar el envío automático del formulario 
          y permitir que el onClick de los botones maneje la acción con el parámetro 'action'. 
          En el caso de 'Crear', si el usuario pulsa Enter, la acción por defecto es 'back'.
      */}
      <form onSubmit={(e) => isEditing ? e.preventDefault() : manejarEnvio(e, 'back')} className="formulario-post">
        
        <div className="form-group">
          <label htmlFor="title">Título:</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="form-input"
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="body">Contenido:</label>
          <textarea
            id="body"
            name="body"
            value={formData.body}
            onChange={handleChange}
            className="form-textarea"
            rows="5"
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="userId">Usuario ID:</label>
          <input
            type="number"
            id="userId"
            name="userId"
            value={formData.userId}
            onChange={handleChange}
            className="form-input"
            min="1"
            required
          />
        </div>
        
        <div className="form-actions">
          {isEditing ? (
            <>
              {/* Botón 1: Actualizar y Continuar Editando */}
              <button 
                type="submit" 
                className="btn-primary"
                disabled={cargando}
                // Llama a manejarEnvio y pasa 'continue'
                onClick={(e) => manejarEnvio(e, 'continue')} 
              >
                {cargando ? 'Guardando...' : 'Actualizar y Continuar Editando'}
              </button>

              {/* Botón 2: Actualizar y Regresar a Listado */}
              <button 
                type="submit" 
                className="btn-success" // Usé btn-success por distinción visual
                disabled={cargando}
                // Llama a manejarEnvio y pasa 'back'
                onClick={(e) => manejarEnvio(e, 'back')} 
                style={{ marginLeft: '10px' }}
              >
                {cargando ? 'Guardando...' : 'Actualizar y Regresar a Listado'}
              </button>
            </>
          ) : (
            // Opción para CREAR (solo un botón que lleva de vuelta al listado)
            <button 
              type="submit" 
              className="btn-primary"
              disabled={cargando}
              // Para crear, la acción por defecto es 'back'
              onClick={(e) => manejarEnvio(e, 'back')} 
            >
              {cargando ? 'Guardando...' : 'Crear Post'}
            </button>
          )}
          
          {/* Botón Cancelar (se mantiene igual) */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary"
            style={!isEditing ? { marginLeft: '10px' } : {}}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

export default FormularioPost;