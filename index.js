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

const paymentForm = document.getElementById("payment-form")

// إزالة الخطأ السابق عند تعديل الحقل
paymentForm.addEventListener("input", function(e) {
    if (e.target instanceof HTMLInputElement) {
        e.target.setCustomValidity("")
    }
})


paymentForm.addEventListener("submit", function(e) {
    e.preventDefault()

    const nameInput = paymentForm.elements.namedItem("customerName")
    const cardInput = paymentForm.elements.namedItem("cardNumber")
    const cvvInput = paymentForm.elements.namedItem("cvv")

    const customerName = nameInput.value.trim()

    nameInput.setCustomValidity(
        customerName ? "" : "Enter your name."
    )

    cardInput.setCustomValidity(
        /^[0-9]{14}$/.test(cardInput.value)
            ? ""
            : "Card number must contain exactly 14 digits."
    )

    cvvInput.setCustomValidity(
        /^[0-9]{3}$/.test(cvvInput.value)
            ? ""
            : "CVV must contain exactly 3 digits."
    )

    if (!paymentForm.reportValidity()) return

    paymentModal.close()
    orderArray.length = 0
    paymentForm.reset()

    const orderSection = document.getElementById("order")

    orderSection.innerHTML = `
    <h2 class="order-success" tabindex="-1"></h2>

    <div class="customer-review">
        <h3>Rate your experience</h3>

        <div class="review-stars"
             role="group"
             aria-label="Choose a rating">
            ${[1, 2, 3, 4, 5].map(rating => `
                <button
                    type="button"
                    class="rating-star"
                    data-rating="${rating}"
                    aria-label="Rate ${rating} out of 5"
                    aria-pressed="false"
                >☆</button>
            `).join("")}
        </div>

        <p class="rating-feedback" role="status"></p>
    </div>
`

    const message = orderSection.querySelector(".order-success")

    message.textContent =
        `Thanks, ${customerName}! Your order is on its way.`

    message.focus()
})


document.addEventListener("click", function(e) {
    if (!(e.target instanceof Element)) return

    const star = e.target.closest(".rating-star")
    if (!star) return

    const rating = Number(star.dataset.rating)
    const review = star.closest(".customer-review")

    review.querySelectorAll(".rating-star").forEach(function(button) {
        const value = Number(button.dataset.rating)
        const filled = value <= rating

        button.textContent = filled ? "★" : "☆"
        button.classList.toggle("is-selected", filled)
        button.setAttribute("aria-pressed", String(value === rating))
    })

    review.querySelector(".rating-feedback").textContent =
        `Your rating: ${rating}/5. Thank you!`
})



    function getFreeQuantity(item) {
    if (item.offer !== "buy2get1") return 0

    return Math.floor(item.quantity / 3)
}

function getItemTotal(item) {
    const paidQuantity = item.quantity - getFreeQuantity(item)

    return item.price * paidQuantity
}


let orderFeedbackTimer

function showOrderFeedback(itemId) {
    const item = orderArray.find(function(item) {
        return String(item.id) === String(itemId)
    })

    if (!item) return

    const feedback = document.getElementById("order-feedback")
    if (!feedback) return

    const price = getItemTotal(item).toFixed(2)
    const freeQuantity = getFreeQuantity(item)

    feedback.textContent =
        `${item.name} added · Qty: ${item.quantity} · $${price}` +
        (freeQuantity > 0 ? ` · ${freeQuantity} free` : "")

    feedback.classList.add("is-visible")

    clearTimeout(orderFeedbackTimer)

    orderFeedbackTimer = setTimeout(function() {
        feedback.classList.remove("is-visible")
    }, 3000)
}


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
showOrderFeedback(menuItem.id)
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
    $${getItemTotal(item).toFixed(2)}
</p>
               
                
            </div>
        `
    }).join("")

    const totalPrice = orderArray.reduce(function(total, item) {
    return total + getItemTotal(item)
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

