const header = document.querySelector( 'header' );

window.addEventListener( 'scroll', () => {
    header.classList.toggle( 'sticky', window.scrollY > 80 );
} );

let menu = document.querySelector( '#menu-icon' );
let navList = document.querySelector( '.nav-list' );

menu.onclick = () => {
    menu.classList.toggle( 'bx-x' );
    navList.classList.toggle( 'open' );
};

window.onscroll = () => {
    menu.classList.remove( 'bx-x' );
    navList.classList.remove( 'open' );
};




// Function to update the total price
function updateTotalPrice(productRow) {
	const quantityControls = productRow.querySelectorAll('.quantity-control');
	let totalPrice = 0;

	quantityControls.forEach(control => {
		const quantity = parseInt(control.querySelector('.quantity').textContent);
		const price = parseFloat(control.querySelector('.quantity-plus').getAttribute('data-price'));
		totalPrice += quantity * price;
	});

	// Update the total price display
	const priceElement = productRow.querySelector('.price h6');
	priceElement.textContent = `دج${totalPrice.toFixed(2)}`;
}





// Function to update the order summary table
function updateOrderSummary() {
	const productRows = document.querySelectorAll('.row');
	const tableBody = document.querySelector('#orderTable tbody');
	let totalPrice = 0;

	// Clear the table body
	tableBody.innerHTML = '';

	// Iterate through all product rows
	productRows.forEach(row => {
		const productName = row.querySelector('h3').textContent;
		const sizeOptions = row.querySelectorAll('.size-option');

		sizeOptions.forEach(option => {
			const size = option.querySelector('span').textContent.split(' - ')[0];
			const quantity = parseInt(option.querySelector('.quantity').textContent);
			const price = parseFloat(option.querySelector('.quantity-plus').getAttribute('data-price'));

			if (quantity > 0) {
				// Add a new row to the table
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
	});

	// Update the total price
	document.getElementById('totalPrice').textContent = `دج${totalPrice.toFixed(2)}`;
}

// Add event listeners to all + and - buttons
document.querySelectorAll('.quantity-plus').forEach(button => {
	button.addEventListener('click', function () {
		const quantityElement = this.parentElement.querySelector('.quantity');
		let quantity = parseInt(quantityElement.textContent);
		quantity++;
		quantityElement.textContent = quantity;
		updateTotalPrice(this.closest('.row'));
		updateOrderSummary(); // Update the order summary table
	});
});

document.querySelectorAll('.quantity-minus').forEach(button => {
	button.addEventListener('click', function () {
		const quantityElement = this.parentElement.querySelector('.quantity');
		let quantity = parseInt(quantityElement.textContent);
		if (quantity > 0) {
			quantity--;
			quantityElement.textContent = quantity;
			updateTotalPrice(this.closest('.row'));
			updateOrderSummary(); // Update the order summary table
		}
	});
});


document.getElementById("orderForm").addEventListener("submit", function (event) {
    event.preventDefault();

    let orderDetails = [];
    let rows = document.querySelectorAll("#orderTable tbody tr");

    rows.forEach(row => {
        let columns = row.querySelectorAll("td");
        let product = columns[0].innerText.trim();
        let size = columns[1].innerText.trim();
        let quantity = parseInt(columns[2].innerText.trim(), 10); // Convert to number
        let priceText = columns[3].innerText.trim().replace("دج", "").replace(",", "."); // Remove "دج" and convert to valid number format
        let price = parseFloat(priceText); // Convert to number

        orderDetails.push({
            product: product,
            size: size,
            quantity: quantity,
            price: price
        });
    });

    // Clean input data
    let fullName = document.getElementById("fullName").value.trim();
    let phone = document.getElementById("phone").value.trim();
    let wilaya = document.getElementById("wilaya").value;
    let baladiya = document.getElementById("baladiya").value.trim();
    let totalText = document.getElementById("totalPrice").innerText.trim().replace("دج", "").replace(",", ".");
    let total = parseFloat(totalText); // Ensure it's a number

    let formData = {
        fullName: fullName,
        phone: phone,
        wilaya: wilaya,
        baladiya: baladiya,
        orders: orderDetails,
        total: total
    };

    console.log(formData); // Debugging: Check the cleaned data in the console

    // Convert formData to query parameters
    const queryParams = new URLSearchParams();
    queryParams.set("fullName", formData.fullName);
    queryParams.set("phone", formData.phone);
    queryParams.set("wilaya", formData.wilaya);
    queryParams.set("baladiya", formData.baladiya);
    queryParams.set("orders", JSON.stringify(formData.orders)); // Convert orders array to JSON string
    queryParams.set("total", formData.total);

    // Send the data as a GET request
    fetch(`https://script.google.com/macros/s/AKfycbz69MfRHC6GJdFiP8toDDfC8tTLta16xDuL8nw4LlY8QbAq7AveWWyWBU7nH853Ppu6/exec?${queryParams.toString()}`, {
        method: "GET"
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Network response was not ok");
        }
        return response.text(); // First, read the response as text
    })
    .then(text => {
        try {
            const data = JSON.parse(text); // Try to parse the text as JSON
            if (data.status === "success") {
                alert("تم إرسال الطلب بنجاح!");
				window.location.href = "index.html";
            } else {
                alert("خطأ: " + data.message);
            }
        } catch (error) {
            console.error("Failed to parse response:", text); // Log the raw response for debugging
            throw new Error("Invalid JSON response");
        }
    })
    .catch(error => alert("فشل الاتصال بالسيرفر: " + error));
});





const cardsContainer = document.querySelector(".cards-container");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");

// Scroll to the left
prevBtn.addEventListener("click", () => {
    cardsContainer.scrollBy({
        left: -300, // Scroll by the width of one card
        behavior: "smooth"
    });
});

// Scroll to the right
nextBtn.addEventListener("click", () => {
    cardsContainer.scrollBy({
        left: 300, // Scroll by the width of one card
        behavior: "smooth"
    });
});

setInterval(() => {
    cardsContainer.scrollBy({
        left: 300,
        behavior: "smooth"
    });
}, 5000); // Scroll every 5 seconds