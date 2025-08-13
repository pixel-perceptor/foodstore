const d = document;

let nameUser = d.querySelector("#nombre-usuario");
let selectCliente = d.querySelector("#cliente-select");
let selectProducto = d.querySelector("#producto-select");
let agregarProducto = d.querySelector("#btn-agregar-producto")
let listaAgregar = d.querySelector("#productos-pedido")
let btnCreate = d.querySelector('.btn-create');
let metodoPago = d.querySelector("#metodo-pago")
let descuento = d.querySelector("#descuento")
let aumento = d.querySelector("#aumento")
let cantidad = d.querySelector("#cantidad")
let productosSeleccionados = [];
let pedidoUpdate;


let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.rol
};
//evento para el boton del logout
btnLogout.addEventListener("click", () =>{
    localStorage.removeItem("userLogin");
    location.href = "../login.html";
});
//evento para el navegador
btnCreate.addEventListener('click', () =>{
    //alert("producto :"+ nameInput.value );
    let dataPedido = getDataPedido();
if (dataPedido) sendDataPedidos(dataPedido);
});
d.addEventListener("DOMContentLoaded", ()=>{    
       getUser();
       llenarListaCli()
       llenarListaPro()
    pedidoUpdate = JSON.parse(localStorage.getItem("pedido"));
    if(pedidoUpdate != null){ 
    updateDataPedido();
 
    }
}
);
let llenarListaCli = async () => {
    let url = "http://localhost/backend-apicrud/index.php?url=clientes";
    try {
        let respuesta = await fetch(url, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        if (!respuesta.ok) {
            alert("No se pudo obtener la lista de clientes");
            return;
        }
        let clientes = await respuesta.json();
        localStorage.setItem("datosListaCli", JSON.stringify(clientes));
        selectCliente.innerHTML = 
        `<option value=""></option>
        `;
        clientes.forEach(cliente => {
            let option = document.createElement("option");
            option.value = cliente.id_cliente; 
            option.textContent = cliente.nombre; 
            selectCliente.appendChild(option);      
         });
    } catch (error) {
        console.error("Error al obtener clientes:", error);
        alert("Ocurrió un error al cargar los clientes.");
    }
};

let llenarListaPro = async () => {
    let url = "http://localhost/backend-apicrud/index.php?url=productos";
    try {
        let respuesta = await fetch(url, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            }
        });

        if (!respuesta.ok) {
            alert("No se pudo obtener la lista de productos");
            return;
        }
        let productos = await respuesta.json();
        localStorage.setItem("datosListaPro", JSON.stringify(productos));
        selectProducto.innerHTML = 
        `<option value=""></option>
        `;
        productos.forEach(producto => {
            let option = document.createElement("option");
            option.value = producto.id; 
            option.textContent = producto.nombre + " <--> $" + producto.precio; 
            selectProducto.appendChild(option);      
         });
    } catch (error) {
        console.error("Error al obtener clientes:", error);
        alert("Ocurrió un error al cargar los clientes.");
    }
};
agregarProducto.addEventListener("click", () => {
    let listaPro = JSON.parse(localStorage.getItem("datosListaPro")) || [];
    let productoEncontrado = listaPro.find(p => p.id == selectProducto.value);

    if (productoEncontrado && cantidad.value) {
        productosSeleccionados.push({
            id_producto: productoEncontrado.id,
            precio: productoEncontrado.precio,
            cantidad: parseInt(cantidad.value)
        });

        // Mostrar en la tabla
        let fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${productoEncontrado.nombre}</td>
            <td>${productoEncontrado.precio}</td>
            <td>${cantidad.value}</td>
            <td>${productoEncontrado.precio * cantidad.value}</td>
            <td><button class="btn btn-danger btn-sm">Eliminar</button></td>
        `;
        listaAgregar.appendChild(fila);

        // limpiar campos
        selectProducto.value = "";
        cantidad.value = "";
    } else {
        alert("Selecciona un producto y cantidad");
    }
});

// Construir el objeto para PUT
let getDataPedido = () => {
    if (!selectCliente.value || !metodoPago.value || productosSeleccionados.length === 0) {
        alert("Todos los campos son obligatorios y debe agregar al menos un producto");
        return null;
    }

    return {
        id_cliente: parseInt(selectCliente.value),
        descuento: -Math.abs(parseInt(descuento.value) || 0), 
        metodo_pago: metodoPago.value,
        aumento: parseInt(aumento.value) || 0,
        productos: productosSeleccionados 
    };
};
let sendDataPedidos = async (pedido) => {
    let url = "http://localhost/backend-apicrud/index.php?url=pedidos";
   try {
        let respuesta = await fetch(url,{
            method: "PUT",
            headers: {
                "Content-Type" : "application/json"
            },
            body: JSON.stringify(pedido)
        });
        if (respuesta.status === 406) {
            alert("Los datos enviados no son admitidos");
        }else{
            let mensaje = await respuesta.json();
            alert(mensaje.message);
            location.href = "../listado-pedidos.html";
        }
    } catch (error) {
        console.log(error);
    }
}
let updateDataPedido = ()=>{
    //agregar datos a editar en los campos del formulario
        selectCliente.value=pedidoUpdate.nombre
        metodoPago.value=pedidoUpdate.metodo_pago
        descuento.value=pedidoUpdate.descuento
        aumento.value=pedidoUpdate.aumento
        selectProducto.value=pedidoUpdate.productos
        cantidad.value=pedidoUpdate.cantidad
       
    let pedido;
    //alternar el boton de crear y editar
    let btnEdit = d.querySelector(".btn-update");
    btnCreate.classList.toggle("d-none");
    btnEdit.classList.toggle("d-none");
    //agregar evento al boton editar
    btnEdit.addEventListener("click",()=>{
        pedido = {
            nombre: pedidoUpdate.nombre,
            descuento: descuento.value,
            metodo_pago: metodoPago.value,
            aumento: aumento.value,
            producto: productosSeleccionados.value,
            cantidad: cantidad.value,
            direccion2: direccion2Input.value,
            descripcion: descripcionCliInput.value
        }
        //borrar info de localStorage
        localStorage.removeItem("pedidosEdit");
        //pasar los datos del producto a la funcion
        sendDataPedidos(pedido);

    });

};
let sendUpdateCliente = async ( pro )=>{
    let url = "http://localhost/backend-apicrud/index.php?url=clientes";
    try {
        let respuesta = await fetch(url,{
            method: "PUT",
            headers: {
                "Content-Type" : "application/json"
            },
            body: JSON.stringify(pro)
        });
        if (respuesta.status === 406) {
            alert("Los datos enviados no son admitidos");
        }else{
            let mensaje = await respuesta.json();
            alert(mensaje.message);
            location.href = "../listado-clientes.html";
        }
    } catch (error) {
        console.log(error);
    }
}


