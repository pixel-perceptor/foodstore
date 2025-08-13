let tablePed = document.querySelector("#table-pedidos > tbody");
let searchInput = document.querySelector("#search-input");
let nameUser = document.querySelector("#nombre-usuario");
let btnLogout = document.querySelector("#btnLogout");

let getUser = () => {
    let user = JSON.parse(localStorage.getItem("userLogin"));
    nameUser.textContent = user.rol
};
//evento para el boton del logout
btnLogout.addEventListener("click", () =>{
    localStorage.removeItem("userLogin");
    location.href = "../login.html";
});
//evento para probar el campo de buscar
searchInput.addEventListener("keyup", ()=>{
    //console.log(searchInput.value);
   searchPedTable();
});
//evento para el navegador
document.addEventListener("DOMContentLoaded", ()=>{
   getTablaPedidos();
    getUser();
});

//funcion para traer los datos de la BD a la tabla
let getTablaPedidos = async ()=>{
    let url = "http://localhost/backend-apicrud/index.php?url=pedidos"
    try {
        let respuesta = await fetch(url,{
            method: "GET",
            headers:{
                "Content-Type" : "application/json"
            }
        })

        if (respuesta.status==204){
            console.log("No hay datos en la BD")
        }else{
            let tablaPedidos = await respuesta.json()
             localStorage.setItem("datosTablaPed", JSON.stringify(tablaPedidos))
             tablaPedidos.forEach((dato, i)=>{
                let row = document.createElement("tr");
                row.innerHTML = `
                    <td> ${i+1} </td>
                    <td> ${dato.nombre + " " + dato.apellido} </td>
                    <td> ${dato.metodo_pago} </td>
                    <td> ${dato.descuento} </td>
                    <td> ${dato.aumento} </td>
                    <td> ${dato.fecha}</td>
                    <td>
                   <button id="btn-edit" onclick="editDataPedidos(${i})" class="btn btn-sm btn-warning btn-edit" type="button"data-id="2"><i class="fas fa-edit"></i>
                    </button> - 
                    <button id="btn-delete" onclick="deleteDataPedido(${i})" type="button" class="btn btn-sm btn-danger btn-delete" data-id="2"><i class="fas fa-trash"></i>
                    </button> -
                     <button  class="btn btn-sm btn-info btn-view"data-id="${dato.id}" data-toggle="modal"data-target="#verPedidoModal"><i class="fas fa-eye"></i>
                     </button>                                     
                     </td>
                `;

                document.addEventListener("click", function(e) {
    let btn = e.target.closest(".btn-view");
    if (btn) {
        let id = btn.dataset.id;
        
        // Ejemplo de cómo rellenar el modal (puedes traer los datos desde un array o fetch)
        document.getElementById("modal-pedido-numero").textContent = id;
        document.getElementById("modal-cliente-nombre").textContent = dato.nombre + dato.nombre || "Nombre cliente";
        document.getElementById("modal-cliente-email").textContent = dato.email || "Email cliente";
        document.getElementById("modal-fecha").textContent = dato.fecha || "Fecha";
        document.getElementById("modal-metodo-pago").textContent = dato.metodo_pago || "Metodo de pago";
        document.getElementById("modal-descuento").textContent = dato.descuento || "Descuento";
        document.getElementById("modal-aumento").textContent = dato.aumento || "Aumento";
        // Si los datos vienen de un API, aquí podrías hacer fetch por ID y luego rellenar
    }
});
                tablePed.appendChild(row);
            });

        }    
        
    } catch (error) {
        console.log(error);
    }
}
//funcion para editar algun producto de la tabla
let editDataPedidos = ( pos )=>{
    let pedidos = [];
    let pedidosSave = JSON.parse(localStorage.getItem("datosTablaPed"));
    if (pedidosSave != null) {
        pedidos = pedidosSave;
    }
    let singlepedidos = pedidos[pos];
    //console.log(singleProduct);
    localStorage.setItem("pedidosEdit", JSON.stringify(singlepedidos));
    localStorage.removeItem("datosTablaPed");
    location.href = "../crear-pedido.html"
}


//funcion para eliminar algun dato de la tabla
let deleteDataPedido = ( pos )=>{
    let pedidos = [];
    let pedidosSave = JSON.parse(localStorage.getItem("datosTablaPed"));
    if (pedidosSave != null) {
        pedidos = pedidosSave;
    }
    let singlepedidos = pedidos[pos];
    //console.log( "Producto a eliminar: "+singleProduct.nombre );
    let IDpedidos = {
        id: singlepedidos.id
    }
    let confirmar = confirm(`¿Deseas eliminar el pedido No. ${singlepedidos.id} ?`);
    if (confirmar) {
        //llamar la funcion para realziar la peticion
        sendDeletePedido( IDpedidos );
    }
}


// Función para formatear a moneda colombiana
function formatearCOP(valor) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP"
    }).format(valor);
}
document.addEventListener("click", async function(e) {
    let btn = e.target.closest(".btn-view");
    if (btn) {
        let id = btn.dataset.id;

        try {
            let res = await fetch(`http://localhost/backend-apicrud/index.php?url=pedidos&id=${id}`);
            let data = await res.json();
            console.log("Pedido completo:", data);

            // Llenar info general
            document.getElementById("modal-pedido-numero").textContent = data.id || "";
            document.getElementById("modal-cliente-nombre").textContent = `${data.nombre || ""} ${data.apellido || ""}`;
            document.getElementById("modal-cliente-email").textContent = data.email || "";
            document.getElementById("modal-fecha").textContent = data.fecha || "";
            document.getElementById("modal-metodo-pago").textContent = data.metodo_pago || "";
            document.getElementById("modal-descuento").textContent = data.descuento || "";
            document.getElementById("modal-aumento").textContent = data.aumento || "";

            // Llenar lista de productos
            let lista = document.getElementById("modal-productos-lista");
            lista.innerHTML = "";
            let total = 0;

            if (Array.isArray(data.detalles)) {
                data.detalles.forEach(prod => {
                    let producto = prod.producto_nombre || "Sin nombre";
                    let precio = parseFloat(prod.precio) || 0;
                    let cantidad = parseInt(prod.cantidad) || 0;
                    let subtotal = precio * cantidad;
                    total += subtotal;

                    lista.innerHTML += `
                        <tr>
                            <td>${producto}</td>
                            <td>${precio}</td>
                            <td>${cantidad}</td>
                            <td>${subtotal}</td>
                        </tr>
                    `;
                });
            } else {
                lista.innerHTML = `<tr><td colspan="4">No hay productos</td></tr>`;
            }

            document.getElementById("modal-total-pedido").textContent = "$" + total.toFixed(2);

        } catch (err) {
            console.error("Error al cargar el pedido:", err);
        }
    }
});







let sendDeletePedido = async ( id )=>{
    let url = "http://localhost/backend-apicrud/index.php?url=pedidos";
    try {
        let respuesta = await fetch(url,{
            method: "DELETE",
            headers: {
                "Content-Type" : "application/json"
            },
            body: JSON.stringify(id)
        });
        if (respuesta.status === 406) {
            alert("El ID enviado no fue admitido");
        }else{
            let mensaje = await respuesta.json();
            alert(mensaje.message);
            location.reload();
        }
    } catch (error) {
        console.log(error);
    }
}

//funcion para quitar productos de la tabla
let clearDataped = ()=>{
    let rowTable = document.querySelectorAll("#table-pedidos > tbody > tr");
    //console.log(rowTable);
    rowTable.forEach((row)=>{
        row.remove();
    });
};

//funcion para buscar un product de la tabla
let searchPedTable = ()=>{
    let pedidos = [];
    let pedidosSave = JSON.parse(localStorage.getItem("datosTablaPed"));
    if (pedidosSave != null) {
        pedidos = pedidosSave;
    }

    //console.log(products);
    //obtener lo escrito en campo de texto
    let textSearch = searchInput.value.toLowerCase();
    //console.log(textSearch);
    clearDataped();
    let i = 0;
    for (let pro of pedidos) {
        //comprobar coincidencia de los productos
        if ( pro.id.toLowerCase().indexOf(textSearch) != -1) {
            console.log("encontre algo");
            let row = document.createElement("tr");
                row.innerHTML = `
                    <td> ${i+1} </td>
                    <td> ${dato.nombre + " " + dato.apellido} </td>
                    <td> ${pro.metodo_pago} </td>
                    <td> ${pro.descuento} </td>
                    <td> ${pro.aumento} </td>
                    <td> ${pro.fecha}</td>
                    <td>
                   <button id="btn-edit" onclick="editDataPedidos(${i})" class="btn btn-sm btn-warning btn-edit" type="button"data-id="2"><i class="fas fa-edit"></i>
                    </button> - 
                    <button id="btn-delete" onclick="deleteDataPedido(${i})" type="button" class="btn btn-sm btn-danger btn-delete" data-id="2"><i class="fas fa-trash"></i>
                    </button> -
                     <button  class="btn btn-sm btn-info btn-view"data-id="${pro.id}" data-toggle="modal"data-target="#verPedidoModal"><i class="fas fa-eye"></i>
                     </button>                                     
                     </td>
                `;
                tablePed.appendChild(row);
        }
    }

};