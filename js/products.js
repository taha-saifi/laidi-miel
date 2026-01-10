
// JavaScript for Quantity Controls and Order Form Submission

// Custom Notification Function
function showNotification(type, title, message, redirectUrl = null) {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'notification-overlay';
    
    // Create modal
    const modal = document.createElement('div');
    modal.className = 'notification-modal';
    
    // Create icon
    const icon = document.createElement('div');
    icon.className = `notification-icon ${type}`;
    icon.innerHTML = type === 'success' ? '<i class="bx bx-check"></i>' : '<i class="bx bx-x"></i>';
    
    // Create title
    const titleEl = document.createElement('h2');
    titleEl.textContent = title;
    
    // Create message
    const messageEl = document.createElement('p');
    messageEl.textContent = message;
    
    // Create button
    const button = document.createElement('button');
    button.className = 'notification-btn';
    button.textContent = 'حسناً';
    button.onclick = () => {
        overlay.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(overlay);
            if (redirectUrl) {
                window.location.href = redirectUrl;
            }
        }, 300);
    };
    
    // Assemble modal
    modal.appendChild(icon);
    modal.appendChild(titleEl);
    modal.appendChild(messageEl);
    modal.appendChild(button);
    overlay.appendChild(modal);
    
    // Add to body and show
    document.body.appendChild(overlay);
    setTimeout(() => overlay.classList.add('show'), 10);
}

document.querySelectorAll('.quantity-plus').forEach(button => {
    button.addEventListener('click', function () {
        const quantityElement = this.parentElement.querySelector('.quantity');
        let quantity = parseInt(quantityElement.textContent);
        quantity++;
        quantityElement.textContent = quantity;
        updateTotalPrice(this.closest('.product-page'));
        updateOrderSummary();
    });
});

document.querySelectorAll('.quantity-minus').forEach(button => {
    button.addEventListener('click', function () {
        const quantityElement = this.parentElement.querySelector('.quantity');
        let quantity = parseInt(quantityElement.textContent);
        if (quantity > 0) {
            quantity--;
            quantityElement.textContent = quantity;
            updateTotalPrice(this.closest('.product-page'));
            updateOrderSummary();
        }
    });
});

function updateTotalPrice(productSection) {
    const sizeOptions = productSection.querySelectorAll('.size-option');
    let totalPrice = 0;

    sizeOptions.forEach(option => {
        const quantity = parseInt(option.querySelector('.quantity').textContent);
        const price = parseFloat(option.querySelector('.quantity-plus').getAttribute('data-price'));
        totalPrice += quantity * price;
    });

    const priceElement = productSection.querySelector('.price h6');
    priceElement.textContent = `دج${totalPrice.toFixed(2)}`;
}

function updateOrderSummary() {
    const productName = document.querySelector('.product-info h1').textContent;
    const sizeOptions = document.querySelectorAll('.size-option');
    const tableBody = document.querySelector('#orderTable tbody');
    let totalPrice = 0;

    // Clear the table body
    tableBody.innerHTML = '';

    sizeOptions.forEach(option => {
        const size = option.querySelector('span').textContent.split(' - ')[0];
        const quantity = parseInt(option.querySelector('.quantity').textContent);
        const price = parseFloat(option.querySelector('.quantity-plus').getAttribute('data-price'));

        if (quantity > 0) {
            const rowTotal = quantity * price;
            totalPrice += rowTotal;

            const newRow = document.createElement('tr');
            newRow.innerHTML = `
                <td>${productName}</td>
                <td>${size}</td>
                <td>${quantity}</td>
                <td>دج${rowTotal.toFixed(2)}</td>
            `;
            tableBody.appendChild(newRow);
        }
    });

    // Update the total price
    document.getElementById('totalPrice').textContent = `دج${totalPrice.toFixed(2)}`;
}

// Initialize order summary on page load
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on a product page (has order table)
    if (document.getElementById('orderTable')) {
        updateOrderSummary();
    }
});

document.getElementById("orderForm").addEventListener("submit", function (event) {
    event.preventDefault();

    // Get order details from table
    let orderDetailsText = "";
    let rows = document.querySelectorAll("#orderTable tbody tr");

    rows.forEach(row => {
        let columns = row.querySelectorAll("td");
        let product = columns[0].innerText.trim();
        let size = columns[1].innerText.trim();
        let quantity = columns[2].innerText.trim();
        let price = columns[3].innerText.trim();
        
        orderDetailsText += `${product} - ${size} - الكمية: ${quantity} - ${price}\n`;
    });

    // Get form data
    let fullName = document.getElementById("fullName").value.trim();
    let phone = document.getElementById("phone").value.trim();
    let wilaya = document.getElementById("wilaya").value;
    let baladiya = ""; // Empty - field removed from form
    let address = ""; // Empty - field removed from form
    let totalPrice = document.getElementById("totalPrice").innerText.trim();

    // Validate phone number (exactly 10 digits)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
        showNotification('error', 'خطأ في رقم الهاتف', 'رقم الهاتف يتكون من 10 أرقام');
        return;
    }

    // Prepare data object
    let formData = {
        fullName: fullName,
        phone: phone,
        wilaya: wilaya,
        baladiya: baladiya,
        address: address,
        orderDetails: orderDetailsText,
        totalPrice: totalPrice
    };

    console.log("Sending order:", formData);

    // IMPORTANT: Replace this URL with your Google Apps Script Web App URL
    const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbynSwp5YVJgymK2LlajjOaTPau41KEzKzN8R3nPymsT7EEpJ_J6OAz18cqLuHgDSxU/exec";

    // Send the data using POST method
    fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(formData)
    })
    .then(() => {
        showNotification(
            'success',
            'تم إرسال الطلب بنجاح! 🎉',
            'شكراً لك! تم استلام طلبك بنجاح. سنتواصل معك قريباً لتأكيد الطلب والتوصيل.',
            '../index.html'
        );
    })
    .catch(error => {
        console.error("Error:", error);
        showNotification(
            'error',
            'حدث خطأ ⚠️',
            'عذراً، حدث خطأ في إرسال الطلب. يرجى المحاولة مرة أخرى أو الاتصال بنا مباشرة على 0674327490',
            null
        );
    });
});
