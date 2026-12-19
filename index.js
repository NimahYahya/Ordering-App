import {menuArray} from "./data.js";

const menuContainer = document.getElementById("menu");  

 const orderArray = [];


document.addEventListener("click", function(e) {
    if (!(e.target instanceof Element)) return

    const button = e.target.closest(
        "[data-item-id], [data-remove-id], .complete-btn"
    )

    if (!button) return

    if (button.dataset.itemId) {
        addItemToOrder(button.dataset.itemId)
    } else if (button.dataset.removeId) {
        removeItemFromOrder(button.dataset.removeId)
    }else if (button.matches(".complete-btn")) {
        openPaymentModal()
    }
})

document.getElementById("payment-form")
    .addEventListener("submit", function(e) {
        e.preventDefault()

        const form = e.currentTarget
        const nameInput = form.elements.namedItem("customerName")
        const customerName = nameInput.value.trim()

        if (!customerName) {
            nameInput.focus()
            return
        }

        document.getElementById("payment-modal").close()

        orderArray.length = 0
        form.reset()

        const orderSection = document.getElementById("order")

        orderSection.innerHTML = `
            <h2 class="order-success" tabindex="-1"></h2>
        `

        const message = orderSection.querySelector(".order-success")

        message.textContent =
            `Thanks, ${customerName}! Your order is on it's way.`

        message.focus()
    })



function addItemToOrder(itemId) {
    const menuItem = menuArray.find(function(item) {
        return String(item.id) === String(itemId)
    })
    

    if (!menuItem) return

    const existingItem = orderArray.find(function(item) {
        return item.id === menuItem.id
    })

    if (existingItem) {
        existingItem.quantity++
    } else {
        orderArray.push({
            ...menuItem,
            quantity: 1
        })
    }

    renderOrder()
}


function removeItemFromOrder(itemId) {
    const itemIndex = orderArray.findIndex(function(item) {
        return String(item.id) === String(itemId)
    })

    if (itemIndex === -1) return

    orderArray.splice(itemIndex, 1)

    renderOrder()
}


const paymentModal = document.getElementById("payment-modal")

function openPaymentModal() {
    paymentModal.showModal()
    document.body.classList.add("modal-open")
}

document.getElementById("close-payment-modal")
    .addEventListener("click", function() {
        paymentModal.close()
    })

paymentModal.addEventListener("close", function() {
    document.body.classList.remove("modal-open")
})

function renderOrder() {
    if (orderArray.length === 0) {
    document.getElementById("order").innerHTML = ""
    return
}
    const orderItemsHtml = orderArray.map(function(item) {
        return `
            <div class="order-item-details">
            <div>
                <h3 class="order-item-name">
                    ${item.name} × ${item.quantity}
                </h3>
                <button class="remove-btn" data-remove-id="${item.id}">remove</button>
              </div>

              
                <p class="order-item-price">
                    $${(item.price * item.quantity).toFixed(2)}
                </p>
               
                
            </div>
        `
    }).join("")

    const totalPrice = orderArray.reduce(function(total, item) {
        return total + item.price * item.quantity
    }, 0)

    document.getElementById("order").innerHTML = `
        <div class="order-container">
            <h1 class="order-title">Your order</h1>

            <div class="order-item">
                ${orderItemsHtml}
            </div>

            <div class="order-total-container">
                <p class="order-total">Total Price:</p>
                <p class="order-total-amount">
                    $${totalPrice.toFixed(2)}
                </p>
            </div>

            <button class="complete-btn" >Complete order</button>
        </div>
    `
}


function renderMenu() {
    menuContainer.innerHTML = menuArray.map(function(item) {
        return `
            <div class="menu-item">
                <div class="item-emoji">${item.emoji}</div>

                <div class="item-details">
                    <h3 class="item-name">${item.name}</h3>
                    <p class="item-ingredients">${item.ingredients}</p>
                    <p class="item-price">$${item.price}</p>
                </div>

                <button
                    type="button"
                    class="add-btn"
                    data-item-id="${item.id}"
                >
                    +
                </button>
            </div>
        `
    }).join("")
}

renderMenu()

