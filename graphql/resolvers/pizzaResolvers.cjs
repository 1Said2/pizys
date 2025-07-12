const pizzaResolvers = {
    Query: {
        pizzas: async (parent, args, context) => {
            // Públicamente accesible - sin autenticación requerida
            return [
                {
                    id: '1',
                    nombre: 'Pizza Margherita',
                    descripcion: 'Clásica pizza italiana con albahaca fresca, mozzarella y salsa de tomate. Una combinación simple pero deliciosa que resalta los sabores tradicionales.',
                    precio: 12.99,
                    disponible: true,
                    ingredientes: [
                        { id: '1', nombre: 'Mozzarella', cantidad: 150 },
                        { id: '2', nombre: 'Tomate', cantidad: 100 },
                        { id: '3', nombre: 'Albahaca', cantidad: 20 }
                    ]
                },
                {
                    id: '2',
                    nombre: 'Pizza Pepperoni',
                    descripcion: 'Pizza clásica americana con pepperoni, mozzarella y salsa de tomate. Perfect para los amantes de los sabores intensos.',
                    precio: 15.99,
                    disponible: true,
                    ingredientes: [
                        { id: '1', nombre: 'Mozzarella', cantidad: 150 },
                        { id: '2', nombre: 'Tomate', cantidad: 100 },
                        { id: '4', nombre: 'Pepperoni', cantidad: 80 }
                    ]
                },
                {
                    id: '3',
                    nombre: 'Pizza Hawaiana',
                    descripcion: 'La controvertida pero deliciosa combinación de jamón, piña y mozzarella que divide opiniones pero conquista paladares.',
                    precio: 14.99,
                    disponible: false,
                    ingredientes: [
                        { id: '1', nombre: 'Mozzarella', cantidad: 150 },
                        { id: '2', nombre: 'Tomate', cantidad: 100 },
                        { id: '5', nombre: 'Jamón', cantidad: 100 },
                        { id: '6', nombre: 'Piña', cantidad: 80 }
                    ]
                },
                {
                    id: '4',
                    nombre: 'Pizza Vegetariana',
                    descripcion: 'Pizza fresca y saludable con verduras de temporada, champiñones y pimientos. Ideal para vegetarianos y amantes de las verduras.',
                    precio: 13.99,
                    disponible: true,
                    ingredientes: [
                        { id: '1', nombre: 'Mozzarella', cantidad: 150 },
                        { id: '2', nombre: 'Tomate', cantidad: 100 },
                        { id: '7', nombre: 'Champiñones', cantidad: 60 },
                        { id: '8', nombre: 'Pimientos', cantidad: 50 },
                        { id: '9', nombre: 'Cebolla', cantidad: 40 }
                    ]
                },
                {
                    id: '5',
                    nombre: 'Pizza Cuatro Quesos',
                    descripcion: 'Una experiencia cremosa con mozzarella, parmesano, gorgonzola y ricotta. Para los verdaderos amantes del queso.',
                    precio: 16.99,
                    disponible: true,
                    ingredientes: [
                        { id: '1', nombre: 'Mozzarella', cantidad: 100 },
                        { id: '10', nombre: 'Parmesano', cantidad: 50 },
                        { id: '11', nombre: 'Gorgonzola', cantidad: 50 },
                        { id: '12', nombre: 'Ricotta', cantidad: 80 }
                    ]
                },
                {
                    id: '6',
                    nombre: 'Pizza BBQ',
                    descripcion: 'Pizza con pollo a la barbacoa, cebolla morada, maíz y salsa BBQ. Un sabor ahumado que te transportará al sur.',
                    precio: 17.99,
                    disponible: true,
                    ingredientes: [
                        { id: '1', nombre: 'Mozzarella', cantidad: 150 },
                        { id: '13', nombre: 'Pollo BBQ', cantidad: 120 },
                        { id: '14', nombre: 'Cebolla morada', cantidad: 40 },
                        { id: '15', nombre: 'Maíz', cantidad: 30 },
                        { id: '16', nombre: 'Salsa BBQ', cantidad: 25 }
                    ]
                }
            ];
        }
    }
};

module.exports = pizzaResolvers;