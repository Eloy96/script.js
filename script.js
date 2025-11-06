<script>
        // ----- ESTADO DE LA APLICACIÓN -----
        let pages;
        let cart = []; // Array de objetos de pedido
        let currentServiceTitle = null; // El servicio seleccionado (ej. "Impresión B/N")
        let fileObjectURL = null;
        let editingCartItemId = null;
        let currentSelectedSucursal = null; // Guardar la sucursal de config
        
        // --- Declaración de Elementos del DOM ---
        let fileUpload, fileError, configStep0, configStep1FileUpload, configStep2,
            pdfViewerContainer, fileNameEl, changeFileBtn, configForm, 
            estimatedCostEl, configSubmitBtn,
            configCopies, configPageRange, 
            cartCount, cartEmpty, cartFull, cartItemsList, cartTotal, 
            checkoutForm, checkoutSummaryList, checkoutTotal, successUserName, 
            orderNumber, successSucursal, successOrderDetails, successTotal,
            // (Ya no hay product-select)
            paperTypeDropdown, paperTypeToggle, paperTypeOptions, paperTypeWrapper,
            paperSizeDropdown, paperSizeToggle, paperSizeOptions, paperSizeWrapper,
            carasDropdown, carasToggle, carasOptions, carasWrapper,
            detallesDropdown, detallesToggle, detallesOptions, detallesWrapper,
            sucursalConfigDropdown, sucursalConfigToggle, sucursalConfigOptions, // Nuevo en Config
            createServiceBtn,
            // (Sucursal en checkout eliminada)
            acceptTermsCheckbox, paymentFormContainer, paymentSubmitBtn,
            productsLoadingEl,
            configServiceImage, configServiceTitle, configServiceDescription, configVideoContainer,
            // *** NUEVOS CAMPOS DE PRECIO/OFERTA ***
            configServicePrice, configServicePriceValue, configServiceOffer,
            // Header
            headerBackButton, headerHomeButton, headerCartButton, 
            categoriasDropdown, categoriasToggle, categoriasOptions,
            // Mobile Menu
            hamburgerBtn, mobileMenu,
            categoriasDropdownMobile, categoriasToggleMobile, categoriasOptionsMobile,
            headerHomeButtonMobile, headerCartButtonMobile, cartCountMobile,
            // Search
            searchBar, searchBtn;


        // --- DATOS DINÁMICOS ---
        let servicesList = [];
        let allProductData = [];
        
        // --- CONFIGURACIÓN ---
        const GOOGLE_SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSlAp4dDVqSEYfmdTRzOOkoSGvN8o6zWJLuh6VIXDHhWG8d7uF3ZakwaYH-7UAy2pZBH1fCvpoLRh7o/pub?gid=0&single=true&output=csv";
        const RENDER_SERVER_URL = "https://codigoabierto.onrender.com/procesar-pago"; 


        // ----- INICIALIZACIÓN -----
        
        document.addEventListener('DOMContentLoaded', () => {
            
            // --- Asignación de Elementos del DOM ---
            pages = document.querySelectorAll('.page');
            productsLoadingEl = document.getElementById('products-loading');
            
            // Header
            headerBackButton = document.getElementById('header-back-button');
            headerHomeButton = document.getElementById('header-home-button');
            headerCartButton = document.getElementById('header-cart-button');
            categoriasDropdown = document.getElementById('categorias-dropdown');
            categoriasToggle = document.getElementById('categorias-toggle');
            categoriasOptions = document.getElementById('categorias-options');
            
            // Mobile Menu
            hamburgerBtn = document.getElementById('hamburger-btn');
            mobileMenu = document.getElementById('mobile-menu');
            categoriasDropdownMobile = document.getElementById('categorias-dropdown-mobile');
            categoriasToggleMobile = document.getElementById('categorias-toggle-mobile');
            categoriasOptionsMobile = document.getElementById('categorias-options-mobile');
            headerHomeButtonMobile = document.getElementById('header-home-button-mobile');
            headerCartButtonMobile = document.getElementById('header-cart-button-mobile');
            cartCountMobile = document.getElementById('cart-count-mobile');

            // Search
            searchBar = document.getElementById('search-bar');
            searchBtn = document.getElementById('search-btn');

            // Elementos de Config
            configStep0 = document.getElementById('config-step-0');
            configStep1FileUpload = document.getElementById('config-step-1-file-upload');
            configStep2 = document.getElementById('config-step-2');

            fileUpload = document.getElementById('file-upload');
            fileError = document.getElementById('file-error');
            
            pdfViewerContainer = document.getElementById('pdf-viewer-container');
            fileNameEl = document.getElementById('file-name');
            changeFileBtn = document.getElementById('change-file-btn');
            configForm = document.getElementById('config-form');
            estimatedCostEl = document.getElementById('estimated-cost');
            configSubmitBtn = document.getElementById('config-submit-btn');

            // Detalles del Servicio en Config
            configServiceImage = document.getElementById('config-service-image');
            configServiceTitle = document.getElementById('config-service-title');
            configServiceDescription = document.getElementById('config-service-description');
            configVideoContainer = document.getElementById('config-video-container');
            configServicePrice = document.getElementById('config-service-price'); // NUEVO
            configServicePriceValue = document.getElementById('config-price-value'); // NUEVO
            configServiceOffer = document.getElementById('config-service-offer'); // NUEVO

            // Dropdowns de Configuración
            paperTypeWrapper = document.getElementById('paper-type-wrapper');
            paperTypeDropdown = document.getElementById('paper-type-dropdown');
            paperTypeToggle = document.getElementById('paper-type-toggle');
            paperTypeOptions = document.getElementById('paper-type-options');
            
            paperSizeWrapper = document.getElementById('paper-size-wrapper');
            paperSizeDropdown = document.getElementById('paper-size-dropdown');
            paperSizeToggle = document.getElementById('paper-size-toggle');
            paperSizeOptions = document.getElementById('paper-size-options');
            
            carasWrapper = document.getElementById('caras-wrapper');
            carasDropdown = document.getElementById('caras-dropdown');
            carasToggle = document.getElementById('caras-toggle');
            carasOptions = document.getElementById('caras-options');
            
            detallesWrapper = document.getElementById('detalles-wrapper');
            detallesDropdown = document.getElementById('detalles-dropdown');
            detallesToggle = document.getElementById('detalles-toggle');
            detallesOptions = document.getElementById('detalles-options');

            // Sucursal en Config
            sucursalConfigDropdown = document.getElementById('sucursal-config-dropdown');
            sucursalConfigToggle = document.getElementById('sucursal-config-toggle');
            sucursalConfigOptions = document.getElementById('sucursal-config-options');
            createServiceBtn = document.getElementById('create-service-btn');
            
            configCopies = document.getElementById('config-copies');
            configPageRange = document.getElementById('config-page-range');
            
            // Carrito
            cartCount = document.getElementById('cart-count');
            cartEmpty = document.getElementById('cart-empty');
            cartFull = document.getElementById('cart-full');
            cartItemsList = document.getElementById('cart-items-list');
            cartTotal = document.getElementById('cart-total');

            // Checkout
            checkoutForm = document.getElementById('checkout-form');
            checkoutSummaryList = document.getElementById('checkout-summary-list');
            checkoutTotal = document.getElementById('checkout-total');
            
            successUserName = document.getElementById('success-user-name');
            orderNumber = document.getElementById('order-number');
            successSucursal = document.getElementById('success-sucursal');
            successOrderDetails = document.getElementById('success-order-details');
            successTotal = document.getElementById('success-total');
            
            acceptTermsCheckbox = document.getElementById('accept-terms');
            paymentFormContainer = document.getElementById('payment-form-container');
            paymentSubmitBtn = document.getElementById('payment-submit-btn');
            
            // --- Fin de Asignación ---

            // --- Listeners de Eventos ---
            if (headerBackButton) headerBackButton.addEventListener('click', goBackOrHome);
            if (headerHomeButton) headerHomeButton.addEventListener('click', () => showPage('page-home'));
            if (headerCartButton) headerCartButton.addEventListener('click', () => showPage('page-cart'));
            if (hamburgerBtn) hamburgerBtn.addEventListener('click', toggleMobileMenu);
            if (headerHomeButtonMobile) headerHomeButtonMobile.addEventListener('click', () => { showPage('page-home'); closeMobileMenu(); });
            if (headerCartButtonMobile) headerCartButtonMobile.addEventListener('click', () => { showPage('page-cart'); closeMobileMenu(); });

            if (searchBtn) searchBtn.addEventListener('click', handleSearch);
            if (searchBar) searchBar.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') handleSearch();
            });

            if (fileUpload) fileUpload.addEventListener('change', handleFileValidation);
            if (changeFileBtn) changeFileBtn.addEventListener('click', handleChangeFile); // *** CORRECCIÓN DE BUG ***
            
            // Inicializar todos los dropdowns personalizados
            initCustomDropdown(categoriasDropdown, (serviceTitle) => { loadProductConfiguration(serviceTitle); closeMobileMenu(); });
            initCustomDropdown(categoriasDropdownMobile, (serviceTitle) => { loadProductConfiguration(serviceTitle); closeMobileMenu(); });
            initCustomDropdown(paperSizeDropdown, handleSizeChange);     // -> Papel
            initCustomDropdown(paperTypeDropdown, handlePaperChange);      // -> Caras
            initCustomDropdown(carasDropdown, handleCarasChange);         // -> Detalles
            initCustomDropdown(detallesDropdown, calculateCost);         // -> Costo
            initCustomDropdown(sucursalConfigDropdown, (value) => { currentSelectedSucursal = value; }); // Guardar sucursal
            
            if (createServiceBtn) createServiceBtn.addEventListener('click', handleCreateService); // Botón "Crear Servicio"
            
            if (configForm) {
                configForm.addEventListener('submit', handleConfigSubmit);
                configForm.addEventListener('change', calculateCost); // Para radios y inputs
            }
            if (checkoutForm) checkoutForm.addEventListener('submit', handleCheckoutSubmit);
            
            if (acceptTermsCheckbox) {
                acceptTermsCheckbox.addEventListener('change', () => {
                    if (acceptTermsCheckbox.checked) {
                        if(paymentFormContainer) paymentFormContainer.classList.remove('hidden');
                        if(paymentSubmitBtn) paymentSubmitBtn.classList.remove('hidden');
                    } else {
                        if(paymentFormContainer) paymentFormContainer.classList.add('hidden');
                        if(paymentSubmitBtn) paymentSubmitBtn.classList.add('hidden');
                    }
                });
            }

            // Listener global para cerrar dropdowns
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.custom-dropdown')) {
                    closeAllDropdowns();
                }
            });

            // *** Cargar productos desde el GOOGLE SHEET ***
            loadProductsFromSheet();
        });
        
        /**
         * Llama al CSV público de Google Sheet para obtener la lista de productos.
         */
        async function loadProductsFromSheet() {
            try {
                // Usamos un proxy CORS simple para evitar bloqueos
                const proxyUrl = 'https://api.allorigins.win/raw?url=';
                const response = await fetch(proxyUrl + encodeURIComponent(GOOGLE_SHEET_CSV_URL));
                
                if (!response.ok) {
                    throw new Error(`Error de red: ${response.statusText}`);
                }
                
                const csvText = await response.text();
                
                // Limpiar saltos de línea de Windows (\r) y dividir
                const rows = csvText.replace(/\r/g, "").split('\n').map(row => {
                    // Dividir por comas y limpiar espacios y comillas
                    return row.split(',').map(cell => cell.trim().replace(/"/g, ''));
                });
                
                // Quitar la fila de encabezado
                const header = rows.shift(); 
                
                // Guardar todos los datos (las 108 filas)
                // Filtrar filas vacías que a veces genera Google Sheets
                allProductData = rows.filter(row => row.length > 1 && row[0]); 
                
                // Extraer los servicios únicos (Columna A)
                const uniqueServices = [...new Set(allProductData.map(row => row[0]).filter(Boolean))]; // filter(Boolean) ignora celdas vacías
                
                // Crear la lista de servicios para el Home
                servicesList = uniqueServices.map(serviceName => {
                    // Encontrar la primera fila que coincide con este servicio
                    const serviceDataRow = allProductData.find(row => row[0] === serviceName);
                    
                    // Obtener los nuevos datos de las columnas
                    // G=6, H=7, I=8, J=9 (PrecioBase), K=10 (Oferta)
                    const imageUrl = (serviceDataRow && serviceDataRow[6]) ? serviceDataRow[6] : `https://placehold.co/600x400/0033a0/white?text=${encodeURIComponent(serviceName)}`;
                    const youtubeId = (serviceDataRow && serviceDataRow[7]) ? serviceDataRow[7] : null;
                    const longDescription = (serviceDataRow && serviceDataRow[8]) ? serviceDataRow[8] : `Configura tu servicio de ${serviceName}. (Descripción no disponible).`;
                    const precioBase = (serviceDataRow && serviceDataRow[9]) ? serviceDataRow[9] : null; // NUEVO
                    const oferta = (serviceDataRow && serviceDataRow[10]) ? serviceDataRow[10] : null; // NUEVO

                    return {
                        id: serviceName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
                        title: serviceName,
                        description: `Configura tu servicio de ${serviceName}.`, 
                        imageUrl: imageUrl, 
                        youtubeId: youtubeId, 
                        longDescription: longDescription,
                        precioBase: precioBase, // NUEVO
                        oferta: oferta // NUEVO
                    };
                });
                
                // *** NUEVO: Poblar el dropdown de Categorías en el header ***
                populateCategoriesDropdown();
                
                // Ahora que tenemos los datos, renderizamos el Home
                renderProducts();
                // Y mostramos la página (ocultando el 'loading')
                showPage('page-home');
                
            } catch (error) {
                console.error("Error fatal al cargar productos:", error);
                // Mostrar un error al usuario
                if (productsLoadingEl) {
                    productsLoadingEl.innerHTML = `<div class="text-red-600 text-center p-8">
                        <h2 class="text-2xl font-bold mb-4">Error al cargar servicios</h2>
                        <p>No se pudo conectar con la base de datos de productos. Por favor, intente más tarde.</p>
                        <p class="text-sm mt-4">${error.message}</p>
                    </div>`;
                }
            }
        }

        // ----- LÓGICA DE MENÚ DESPLEGABLE PERSONALIZADO -----

        function initCustomDropdown(dropdownEl, callback = null) {
            if (!dropdownEl) return;
            const toggleBtn = dropdownEl.querySelector('.dropdown-toggle');
            const optionsContainer = dropdownEl.querySelector('.dropdown-options');
            if (!toggleBtn || !optionsContainer) return;

            toggleBtn.addEventListener('click', (e) => {
                e.stopPropagation(); 
                closeAllDropdowns(dropdownEl);
                optionsContainer.classList.toggle('hidden');
            });

            optionsContainer.addEventListener('click', (e) => {
                const option = e.target.closest('.dropdown-option');
                if (!option) return;
                const value = option.dataset.value;
                const label = option.textContent;
                
                toggleBtn.querySelector('.dropdown-label').textContent = label;
                toggleBtn.dataset.value = value;
                
                optionsContainer.classList.add('hidden');
                if (callback) {
                    callback(value); // Pasar el valor seleccionado al callback
                }
            });
        }

        function closeAllDropdowns(exceptEl = null) {
            document.querySelectorAll('.custom-dropdown').forEach(el => {
                if (el !== exceptEl) {
                    const options = el.querySelector('.dropdown-options');
                    if (options) {
                        options.classList.add('hidden');
                    }
                }
            });
            // *** CORRECCIÓN BUG RESPONSIVE ***
            // Asegurarse de que el menú de hamburguesa también se cierre
            if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
                 if (exceptEl && !exceptEl.closest('#mobile-menu') && !exceptEl.closest('#hamburger-btn')) {
                    closeMobileMenu();
                 } else if (!exceptEl) {
                    closeMobileMenu();
                 }
            }
        }
        
        // (No se usan radios en este formulario)
        function selectRadio() {}
        function updateRadioVisuals() {}


        // ----- NAVEGACIÓN Y RESPONSIVE -----
        
        function showPage(pageId) {
            if (!pages) return; 
            if(productsLoadingEl) productsLoadingEl.classList.add('hidden');
            
            // Control del botón "Volver" del header
            if (pageId === 'page-home' || pageId === 'page-success') { // Ocultar en Home y Éxito
                if (headerBackButton) headerBackButton.classList.add('hidden');
            } else {
                if (headerBackButton) headerBackButton.classList.remove('hidden');
            }
            
            // Cierra el menú de hamburguesa al cambiar de página
            closeMobileMenu();

            pages.forEach(page => {
                if (page.id === pageId) {
                    page.classList.remove('hidden');
                } else {
                    page.classList.add('hidden');
                }
            });
            window.scrollTo(0, 0); 
        }

        // Lógica del botón "Volver" del header
        function goBackOrHome() {
            const currentPage = document.querySelector('.page:not(.hidden)');
            if (currentPage) {
                switch(currentPage.id) {
                    case 'page-config':
                        showPage('page-home');
                        break;
                    case 'page-cart':
                        // Volver a la config O al home (depende de dónde vengas)
                        // Por simplicidad, volvemos al home.
                        showPage('page-home'); 
                        break;
                    case 'page-checkout':
                        showPage('page-cart');
                        break;
                    case 'page-search-results':
                        showPage('page-home');
                        break;
                    case 'page-terms':
                    case 'page-privacy':
                        showPage('page-checkout');
                        break;
                    default:
                        showPage('page-home');
                }
            } else {
                showPage('page-home');
            }
        }
        
        function toggleMobileMenu() {
            if (mobileMenu) mobileMenu.classList.toggle('hidden');
        }
        
        function closeMobileMenu() {
            if (mobileMenu) mobileMenu.classList.add('hidden');
        }


        function clearCartAndHome() {
            cart = [];
            updateCartCount();
            showPage('page-home');
            if (checkoutForm) checkoutForm.reset();
            if (sucursalConfigToggle) { // <-- Apuntar al de config
                sucursalConfigToggle.querySelector('.dropdown-label').textContent = "Selecciona una sucursal";
                sucursalConfigToggle.dataset.value = "";
            }
            if (acceptTermsCheckbox) {
                acceptTermsCheckbox.checked = false;
                if(paymentFormContainer) paymentFormContainer.classList.add('hidden');
                if(paymentSubmitBtn) paymentSubmitBtn.classList.add('hidden');
            }
        }
        
        function formatDescription(text) {
            if (!text) return '<p>Descripción no disponible.</p>';
            let html = '';
            const lines = text.split('|'); // Dividir por el 'pipe'
            let inList = false;
            lines.forEach(line => {
                if (line.startsWith('*')) { // Es un item de lista
                    if (!inList) {
                        html += '<ul class="list-disc pl-5 mt-4 space-y-1">'; // Empezar la lista
                        inList = true;
                    }
                    html += `<li>${line.substring(1)}</li>`; // Añadir item
                } else { // Es un párrafo normal
                    if (inList) {
                        html += '</ul>'; // Cerrar la lista anterior
                        inList = false;
                    }
                    html += `<p class="mb-4">${line}</p>`; // Añadir párrafo
                }
            });
            if (inList) html += '</ul>'; // Asegurarse de cerrar la lista
            return html;
        }

        // ----- LÓGICA DE PRODUCTOS (HOME) -----

        function renderProducts() {
            const productList = document.getElementById('product-list');
            if (!productList) {
                console.error("PANIC: product-list element not found on DOM load.");
                return;
            }
            productList.innerHTML = '';
            // Renderizar desde la DB de servicios (la lista corta)
            servicesList.forEach(product => {
                productList.innerHTML += `
                    <div class="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 transform hover:scale-105 hover:shadow-2xl">
                        <img src="${product.imageUrl}" alt="${product.title}" class="w-full h-56 object-cover">
                        <div class="p-6">
                            <h3 class="text-2xl font-bold text-gray-800 mb-3">${product.title}</h3>
                            <p class="text-gray-600 mb-5">${product.description}</p>
                            <!-- *** BOTÓN CAMBIADO *** -->
                            <button data-service-title="${product.title}" class="w-full bg-blue-600 text-white font-bold py-3 px-5 rounded-lg shadow-md hover:bg-[#0033a0] transition-colors duration-300 configure-btn">
                                Configurar Pedido
                            </button>
                        </div>
                    </div>`;
            });
            
            // *** NUEVO: Listener de Event Delegation para botones de Home ***
            productList.addEventListener('click', (e) => {
                const configureBtn = e.target.closest('.configure-btn');
                if (configureBtn) {
                    loadProductConfiguration(configureBtn.dataset.serviceTitle);
                }
            });
        }

        /**
         * Rellena el dropdown de Categorías en el Header
         */
        function populateCategoriesDropdown() {
            if (!categoriasOptions || !categoriasOptionsMobile) return;
            
            categoriasOptions.innerHTML = ''; // Limpiar Desktop
            categoriasOptionsMobile.innerHTML = ''; // Limpiar Mobile
            
            servicesList.forEach(p => {
                // Crear opción para Desktop
                const optionEl = document.createElement('div');
                optionEl.className = 'dropdown-option p-3 cursor-pointer truncate text-gray-700 hover:bg-gray-100';
                optionEl.dataset.value = p.title; // El valor es el TÍTULO
                optionEl.textContent = p.title;
                categoriasOptions.appendChild(optionEl);

                // Clonar para Mobile
                const optionElMobile = optionEl.cloneNode(true);
                categoriasOptionsMobile.appendChild(optionElMobile);
            });
        }
        
        /**
         * Carga la configuración inicial de un producto (basado en el TÍTULO del servicio)
         */
        function loadProductConfiguration(serviceTitle) {
            currentServiceTitle = serviceTitle; // Guardamos el nombre del servicio
            
            // --- 1. Poblar la NUEVA sección de Detalles ---
            const product = servicesList.find(p => p.title === serviceTitle);
            if (!product) {
                console.error("Producto no encontrado en la lista de servicios:", serviceTitle);
                return; 
            }
            
            if (configServiceTitle) configServiceTitle.textContent = product.title;
            
            // --- NUEVO: Mostrar Precio Base ---
            if (configServicePrice && configServicePriceValue && product.precioBase) {
                configServicePriceValue.textContent = product.precioBase;
                configServicePrice.classList.remove('hidden');
            } else if (configServicePrice) {
                configServicePrice.classList.add('hidden');
            }
            
            // --- NUEVO: Mostrar Oferta ---
            if (configServiceOffer && product.oferta) {
                configServiceOffer.textContent = product.oferta;
                configServiceOffer.classList.remove('hidden');
            } else if (configServiceOffer) {
                configServiceOffer.classList.add('hidden');
            }
            
            if (configServiceDescription) configServiceDescription.innerHTML = formatDescription(product.longDescription);
            
            // Decidir si mostrar Video o Imagen
            if (product.youtubeId && configVideoContainer && configServiceImage) {
                configVideoContainer.innerHTML = `<iframe class="w-full aspect-video rounded-lg" src="https://www.youtube.com/embed/${product.youtubeId}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
                configVideoContainer.classList.remove('hidden');
                configServiceImage.classList.add('hidden');
            } else if (configServiceImage && configVideoContainer) {
                configServiceImage.src = product.imageUrl;
                configServiceImage.alt = product.title;
                configVideoContainer.classList.add('hidden');
                configServiceImage.classList.remove('hidden');
            }
            
            // --- 2. Preparar el formulario ---
            resetConfigForm(); // Resetea los menús
            resetConfigFlow(); // Resetea el flujo de pasos
            
            editingCartItemId = null;
            if (configSubmitBtn) configSubmitBtn.textContent = 'Añadir al Carrito';
            
            // --- 3. Iniciar la cadena de menús dinámicos ---
            handleServiceChange(); // Esto llenará el primer menú (Tamaño)
            
            showPage('page-config');
        }
        
        // (Ya no existe el dropdown de producto)

        // ----- LÓGICA DE FORMULARIO DINÁMICO (NUEVA) -----

        function handleServiceChange() {
            // currentServiceTitle ya está seteado por loadProductConfiguration
            const serviceOptions = allProductData.filter(row => row[0] === currentServiceTitle);
            const uniqueSizes = [...new Set(serviceOptions.map(row => row[1]).filter(Boolean))];
            
            if (uniqueSizes.length > 0) {
                populateDynamicDropdown(paperSizeToggle, paperSizeOptions, uniqueSizes, "Selecciona un tamaño");
                paperSizeWrapper.classList.remove('hidden');
                handleSizeChange(); 
            } else {
                paperSizeWrapper.classList.add('hidden');
                populateDynamicDropdown(paperSizeToggle, paperSizeOptions, [], ""); 
                handleSizeChange(); 
            }
        }

        function handleSizeChange() {
            const selectedService = currentServiceTitle;
            const selectedSize = paperSizeToggle.dataset.value; 
            
            let sizeOptions;
            if (selectedSize) {
                sizeOptions = allProductData.filter(row => row[0] === selectedService && row[1] === selectedSize);
            } else {
                sizeOptions = allProductData.filter(row => row[0] === selectedService);
            }
            
            const uniquePapers = [...new Set(sizeOptions.map(row => row[2]).filter(Boolean))];
            
            if (uniquePapers.length > 0) {
                populateDynamicDropdown(paperTypeToggle, paperTypeOptions, uniquePapers, "Selecciona un papel");
                paperTypeWrapper.classList.remove('hidden');
                handlePaperChange(); 
            } else {
                paperTypeWrapper.classList.add('hidden');
                populateDynamicDropdown(paperTypeToggle, paperTypeOptions, [], "");
                handlePaperChange(); 
            }
        }
        
        function handlePaperChange() {
            const selectedService = currentServiceTitle;
            const selectedSize = paperSizeToggle.dataset.value;
            const selectedPaper = paperTypeToggle.dataset.value;
            
            const paperOptions = allProductData.filter(row => 
                row[0] === selectedService && 
                row[1] === selectedSize &&
                row[2] === selectedPaper
            );
            
            const uniqueCaras = [...new Set(paperOptions.map(row => row[3]).filter(Boolean))];

            if (uniqueCaras.length > 0) {
                populateDynamicDropdown(carasToggle, carasOptions, uniqueCaras, "Selecciona caras");
                carasWrapper.classList.remove('hidden');
                handleCarasChange();
            } else {
                carasWrapper.classList.add('hidden');
                populateDynamicDropdown(carasToggle, carasOptions, [], "");
                handleCarasChange();
            }
        }
        
        function handleCarasChange() {
            const selectedService = currentServiceTitle;
            const selectedSize = paperSizeToggle.dataset.value;
            const selectedPaper = paperTypeToggle.dataset.value;
            const selectedCaras = carasToggle.dataset.value;

            const carasOptions = allProductData.filter(row => 
                row[0] === selectedService && 
                row[1] === selectedSize &&
                row[2] === selectedPaper &&
                row[3] === selectedCaras
            );
            
            // Columna E: Detalles (index 4)
            const uniqueDetalles = [...new Set(carasOptions.map(row => row[4]).filter(Boolean))];

            if (uniqueDetalles.length > 0) {
                populateDynamicDropdown(detallesToggle, detallesOptions, uniqueDetalles, "Selecciona un detalle");
                detallesWrapper.classList.remove('hidden');
            } else {
                detallesWrapper.classList.add('hidden');
                populateDynamicDropdown(detallesToggle, detallesOptions, [], "");
            }
            calculateCost(); 
        }

        function populateDynamicDropdown(toggleBtn, optionsContainer, optionsArray, defaultLabel) {
            if (!toggleBtn || !optionsContainer) return;
            optionsContainer.innerHTML = ''; 
            toggleBtn.querySelector('.dropdown-label').textContent = defaultLabel;
            toggleBtn.dataset.value = "";
            const validOptions = optionsArray.filter(Boolean);
            
            validOptions.forEach((optionText, index) => {
                const optionEl = document.createElement('div');
                optionEl.className = 'dropdown-option p-3 cursor-pointer truncate';
                optionEl.dataset.value = optionText; 
                optionEl.textContent = optionText;
                optionsContainer.appendChild(optionEl);
                
                if (index === 0) {
                    toggleBtn.querySelector('.dropdown-label').textContent = optionText;
                    toggleBtn.dataset.value = optionText;
                }
            });
            
            if (validOptions.length === 1) {
                const option = optionsContainer.querySelector('.dropdown-option');
                if (option) {
                    setTimeout(() => option.click(), 0);
                }
            }
        }

        // ----- LÓGICA DE CONFIGURACIÓN -----

        function handleCreateService() {
            const sucursal = sucursalConfigToggle.dataset.value;
            if (!sucursal) {
                alert("Por favor, selecciona una sucursal de entrega.");
                return;
            }
            currentSelectedSucursal = sucursal; 
            if (configStep0) configStep0.classList.add('hidden');
            if (configStep1FileUpload) configStep1FileUpload.classList.remove('hidden');
            if (configStep2) configStep2.classList.add('hidden');
        }


        function resetConfigForm() {
            if (configForm) configForm.reset();
            // Ocultar y limpiar menús
            [paperSizeWrapper, paperTypeWrapper, carasWrapper, detallesWrapper].forEach(wrapper => {
                if (wrapper) wrapper.classList.add('hidden');
            });
            populateDynamicDropdown(paperSizeToggle, paperSizeOptions, [], "Selecciona un tamaño");
            populateDynamicDropdown(paperTypeToggle, paperTypeOptions, [], "Selecciona un papel");
            populateDynamicDropdown(carasToggle, carasOptions, [], "Selecciona caras");
            populateDynamicDropdown(detallesToggle, detallesOptions, [], "Selecciona un detalle");
            calculateCost();
        }

        function resetConfigFlow() {
            if (configStep0) configStep0.classList.remove('hidden'); 
            if (configStep1FileUpload) configStep1FileUpload.classList.add('hidden'); 
            if (configStep2) configStep2.classList.add('hidden'); 
            
            // *** CORRECCIÓN BUG 3 ***
            // Re-habilitar el botón de crear servicio
            if (createServiceBtn) createServiceBtn.disabled = false;
            
            if (sucursalConfigToggle) {
                sucursalConfigToggle.querySelector('.dropdown-label').textContent = "Selecciona una sucursal";
                sucursalConfigToggle.dataset.value = "";
            }
            currentSelectedSucursal = null;
            if (fileUpload) fileUpload.value = '';
            if (fileError) fileError.textContent = '';
            if (pdfViewerContainer) pdfViewerContainer.innerHTML = '<p class="text-gray-500">Sube un archivo para la vista previa.</p>';
            if (fileNameEl) fileNameEl.textContent = '';
            if (fileObjectURL) {
                URL.revokeObjectURL(fileObjectURL);
                fileObjectURL = null;
            }
        }
        
        /**
         * *** NUEVA FUNCIÓN: Reseteo parcial para "Cambiar Archivo" ***
         */
        function handleChangeFile() {
            if (configStep1FileUpload) configStep1FileUpload.classList.remove('hidden'); // Mostrar subida
            if (configStep2) configStep2.classList.add('hidden'); // Ocultar visor
            
            // Limpiar solo los datos del archivo
            if (fileUpload) fileUpload.value = '';
            if (fileError) fileError.textContent = '';
            if (pdfViewerContainer) pdfViewerContainer.innerHTML = '<p class="text-gray-500">Sube un archivo para la vista previa.</á>';
            if (fileNameEl) fileNameEl.textContent = '';
            
            if (fileObjectURL) {
                URL.revokeObjectURL(fileObjectURL);
                fileObjectURL = null;
            }
            // NO TOCAR configStep0, currentSelectedSucursal, ni createServiceBtn
        }
        
        function isMobile() {
            return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        }

        function handleFileValidation(event) {
            const file = event.target.files[0];
            if (!file) return;
            if (file.type !== 'application/pdf') {
                fileError.textContent = 'Error: Solo se admiten archivos PDF.';
                fileUpload.value = ''; return;
            }
            if (file.size > 100 * 1024 * 1024) {
                fileError.textContent = 'Error: El archivo no debe pesar más de 100MB.';
                fileUpload.value = ''; return;
            }
            fileError.textContent = '';
            showFileViewer(file);
        }

        function showFileViewer(file) {
            // file.size solo existe si es un File real (no un objeto de 'edit')
            if (file.size) { 
                if (fileObjectURL) URL.revokeObjectURL(fileObjectURL);
                fileObjectURL = URL.createObjectURL(file);
            }
            
            let urlToShow = file.fileURL || fileObjectURL; // Usar la URL guardada (edit) o la nueva
            
            if (pdfViewerContainer) {
                if (isMobile()) {
                    pdfViewerContainer.innerHTML = `
                        <div class="text-center p-4">
                            <p class="text-lg font-semibold text-gray-700 mb-4">Vista previa no disponible en móvil.</p>
                            <button type="button" onclick="window.open('${urlToShow}', '_blank')" class="bg-blue-600 text-white font-bold py-3 px-6 rounded-lg shadow-md hover:bg-[#0033a0] transition-colors duration-300">
                                Ver PDF
                            </button>
                            <p class="text-sm text-gray-500 mt-4">Se abrirá en una pestaña nueva.</p>
                        </div>`;
                } else {
                    pdfViewerContainer.innerHTML = `<embed src="${urlToShow}" type="application/pdf" width="100%" height="100%">`;
                }
            }
            if (fileNameEl) fileNameEl.textContent = file.name;
            if (configStep1FileUpload) configStep1FileUpload.classList.add('hidden'); 
            if (configStep2) configStep2.classList.remove('hidden'); 
            calculateCost();
        }

        function calculateCost() {
            if (!paperSizeToggle || !paperTypeToggle || !carasToggle || !detallesToggle) return 0;
            try {
                const selServicio = currentServiceTitle; 
                const selTamano = paperSizeToggle.dataset.value;
                const selPapel = paperTypeToggle.dataset.value;
                const selCaras = carasToggle.dataset.value;
                const selDetalles = detallesToggle.dataset.value; 

                const row = allProductData.find(r => 
                    r[0] === selServicio &&
                    r[1] === selTamano && 
                    r[2] === selPapel &&   
                    r[3] === selCaras &&
                    r[4] === selDetalles 
                );

                let basePrice = 0;
                let allSelected = selServicio && 
                    (!paperSizeWrapper || paperSizeWrapper.classList.contains('hidden') || selTamano) &&
                    (!paperTypeWrapper || paperTypeWrapper.classList.contains('hidden') || selPapel) &&
                    (!carasWrapper || carasWrapper.classList.contains('hidden') || selCaras) &&
                    (!detallesWrapper || detallesWrapper.classList.contains('hidden') || selDetalles); 

                if (row && row[5]) { // Columna F = Precio
                    const cleanPrice = row[5].replace('$', '').replace(',', '').trim();
                    basePrice = parseFloat(cleanPrice);
                    if (isNaN(basePrice)) basePrice = 0;
                } else if (allSelected) {
                    console.warn("No se encontró precio para la combinación:", selServicio, selTamano, selPapel, selCaras, selDetalles);
                }

                const copies = (configCopies && parseInt(configCopies.value)) || 1;
                const pageRange = (configPageRange && configPageRange.value) || '';
                
                // *** CORRECCIÓN BUG RANGO PÁGINAS ***
                let numPages = 1; // Default a 1
                if (pageRange) { // Si el usuario escribió algo
                    numPages = parsePageRange(pageRange);
                }
                
                const totalCost = basePrice * numPages * copies;
                if (estimatedCostEl) estimatedCostEl.textContent = `$${totalCost.toFixed(2)} MXN`;
                return totalCost;
                
            } catch (e) {
                console.error("Error calculando costo:", e);
                if (estimatedCostEl) estimatedCostEl.textContent = '$--.-- MXN';
                return 0;
            }
        }

        function parsePageRange(pageRange) {
            let totalPages = 0;
            if (!pageRange) return 1; 
            try {
                const parts = pageRange.split(',');
                parts.forEach(part => {
                    if (part.includes('-')) {
                        const range = part.split('-');
                        const start = parseInt(range[0]);
                        const end = parseInt(range[1]);
                        if (!isNaN(start) && !isNaN(end) && end >= start) {
                            totalPages += (end - start + 1);
                        }
                    } else {
                        if (!isNaN(parseInt(part.trim()))) {
                            totalPages += 1;
                        }
                    }
                });
                return totalPages > 0 ? totalPages : 1;
            } catch (e) {
                return 1;
            }
        }

        function fileToBase64(file) {
            return new Promise((resolve, reject) => {
                if (!file) return reject(new Error("Archivo nulo"));
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve(reader.result.split(',')[1]);
                reader.onerror = error => reject(error);
            });
        }

        async function handleConfigSubmit(event) {
            event.preventDefault();
            calculateCost();
            const file = fileUpload.files[0];
            let fileData = null;
            let fileName = null;
            let fileURLToStore = fileObjectURL;

            try {
                if (editingCartItemId) {
                    const existingItem = cart.find(item => item.id === editingCartItemId);
                    if (file && file.size) { 
                        fileData = await fileToBase64(file);
                        fileName = file.name;
                        if (existingItem.fileURL && existingItem.fileURL !== fileURLToStore) {
                            URL.revokeObjectURL(existingItem.fileURL);
                        }
                    } else { 
                        fileData = existingItem.fileData;
                        fileName = existingItem.fileName;
                        fileURLToStore = existingItem.fileURL;
                    }
                } else { 
                    if (!file || !fileObjectURL) {
                        if (fileError) fileError.textContent = 'Por favor, sube un archivo PDF.';
                        // No llamar a resetConfigFlow(), solo mostrar error
                        return;
                    }
                    fileData = await fileToBase64(file);
                    fileName = file.name;
                }
                if (!fileData) {
                    if (fileError) fileError.textContent = 'Error al procesar el archivo.'; return;
                }
            } catch (error) {
                if (fileError) fileError.textContent = 'Error al leer el archivo.'; return;
            }

            const cost = calculateCost();
            const serviceVal = currentServiceTitle;
            const paperTypeVal = paperTypeToggle.querySelector('.dropdown-label').textContent;
            const paperSizeVal = paperSizeToggle.querySelector('.dropdown-label').textContent;
            const carasVal = carasToggle.querySelector('.dropdown-label').textContent;
            const detallesVal = detallesToggle.querySelector('.dropdown-label').textContent; 
            const sucursalVal = currentSelectedSucursal; 

            // Validar que todo esté seleccionado
            let allSelected = true;
            if (!serviceVal) allSelected = false;
            if (!sucursalVal) {
                alert("Por favor, selecciona una sucursal de entrega.");
                allSelected = false; 
                return;
            }
            if (!paperSizeWrapper.classList.contains('hidden') && (!paperSizeVal || paperSizeToggle.dataset.value === "")) allSelected = false;
            if (!paperTypeWrapper.classList.contains('hidden') && (!paperTypeVal || paperTypeToggle.dataset.value === "")) allSelected = false;
            if (!carasWrapper.classList.contains('hidden') && (!carasVal || carasToggle.dataset.value === "")) allSelected = false;
            if (!detallesWrapper.classList.contains('hidden') && (!detallesVal || detallesToggle.dataset.value === "")) allSelected = false; 
            
            if (!allSelected) {
                alert("Por favor, selecciona todas las opciones (Tamaño, Papel, Caras y Detalles) antes de continuar.");
                return;
            }

            const newItem = {
                id: editingCartItemId || Date.now(), // <-- BUG 1 CORREGIDO: Usa el ID existente
                productId: serviceVal, 
                productTitle: serviceVal,
                fileName: fileName,
                fileURL: fileURLToStore,
                fileData: fileData, 
                config: {
                    servicio: serviceVal,
                    sucursal: sucursalVal, 
                    tamano: paperSizeWrapper.classList.contains('hidden') ? 'N/A' : paperSizeVal,
                    papel: paperTypeWrapper.classList.contains('hidden') ? 'N/A' : paperTypeVal,
                    caras: carasWrapper.classList.contains('hidden') ? 'N/A' : carasVal,
                    detalles: detallesWrapper.classList.contains('hidden') ? 'N/A' : detallesVal, 
                    copies: parseInt(configCopies.value) || 1,
                    pageRange: configPageRange.value || '' // *** CORRECCIÓN BUG 1 ***: Guardar '' (vacío)
                },
                cost: cost
            };
            
            if (editingCartItemId) { // <-- BUG 1 CORREGIDO
                const index = cart.findIndex(item => item.id === editingCartItemId);
                cart[index] = newItem;
            } else {
                cart.push(newItem);
            }
            editingCartItemId = null; // Limpiar el ID después de usarlo
            updateCartCount();
            updateCartDisplay();
            showPage('page-cart');
        }

        // ----- LÓGICA DE CARRITO Y CHECKOUT -----
        function updateCartCount() {
            const count = cart.length;
            if (cartCount) cartCount.textContent = count;
            if (cartCountMobile) cartCountMobile.textContent = count; 
        }

        function updateCartDisplay() {
            if (!cartEmpty || !cartFull) return;
            if (cart.length === 0) {
                cartEmpty.classList.remove('hidden');
                cartFull.classList.add('hidden');
            } else {
                cartEmpty.classList.add('hidden');
                cartFull.classList.remove('hidden');
                if (cartItemsList) {
                    cartItemsList.innerHTML = '';
                    let total = 0;
                    cart.forEach(item => {
                        const product = servicesList.find(p => p.title === item.productTitle);
                        const itemImageUrl = product ? product.imageUrl : 'https://placehold.co/600x400/gray/white?text=Img'; // Fallback
                        
                        // *** CORRECCIÓN RANGO PÁGINAS ***: Mostrar "Completo" si está vacío
                        const pageRangeDisplay = (item.config.pageRange === '' || item.config.pageRange === '1') ? 'Completo' : item.config.pageRange;

                        // *** LAYOUT DEL CARRITO CORREGIDO ***
                        cartItemsList.innerHTML += `
                            <div class="bg-white p-4 md:p-6 rounded-xl shadow-lg flex flex-col md:flex-row gap-4 md:gap-6 items-start">
                                <!-- Col 1: Imagen -->
                                <img src="${itemImageUrl}" alt="${item.productTitle}" class="w-full md:w-32 h-32 rounded-lg object-cover flex-shrink-0">
                                
                                <!-- Col 2: Contenido (toma todo el espacio) -->
                                <div class="flex-grow flex flex-col h-full w-full">
                                    <h4 class="text-lg sm:text-xl font-bold text-gray-800">${item.productTitle}</h4>
                                    <p class="text-sm text-gray-500 mb-3 truncate w-60 sm:w-auto">${item.fileName}</p>
                                    <div class="text-sm text-gray-700 space-y-1">
                                        <p><strong>Sucursal:</strong> ${item.config.sucursal}</p>
                                        ${item.config.tamano !== 'N/A' ? `<p><strong>Tamaño:</strong> ${item.config.tamano}</p>` : ''}
                                        ${item.config.papel !== 'N/A' ? `<p><strong>Papel:</strong> ${item.config.papel}</p>` : ''}
                                        ${item.config.caras !== 'N/A' ? `<p><strong>Caras:</strong> ${item.config.caras}</p>` : ''}
                                        ${item.config.detalles !== 'N/A' ? `<p><strong>Detalle:</strong> ${item.config.detalles}</p>` : ''}
                                        <p><strong>Páginas/Unidades:</strong> ${pageRangeDisplay} | <strong>Juegos:</strong> ${item.config.copies}</p>
                                    </div>
                                    
                                    <!-- Separador (empuja botones abajo) -->
                                    <div class="flex-grow"></div> 
                                    
                                    <!-- Botones y Precio (al fondo de la Col 2) -->
                                    <div class="flex justify-between items-center mt-4 pt-4 border-t">
                                        <p class="text-xl sm:text-2xl font-bold text-[#0033a0]">$${item.cost.toFixed(2)}</p>
                                        <div class="flex-shrink-0">
                                            <button onclick="editCartItem(${item.id})" class="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors duration-300">Editar</button>
                                            <span class="text-gray-300 mx-2">|</span>
                                            <button onclick="removeCartItem(${item.id})" class="text-sm font-medium text-red-600 hover:text-red-800 transition-colors duration-300">Eliminar</button>
                                        </div>
                                    </div>
                                </div>
                            </div>`;
                        total += item.cost;
                    });
                    if (cartTotal) cartTotal.textContent = `$${total.toFixed(2)} MXN`;
                }
            }
        }

        /**
         * *** FUNCIÓN 'editCartItem' COMPLETAMENTE REESCRITA (BUG 1 CORREGIDO) ***
         */
        function editCartItem(itemId) {
            const item = cart.find(item => item.id === itemId);
            if (!item) return;
            
            editingCartItemId = item.id; // <--- Se setea el ID para la edición
            currentServiceTitle = item.productTitle;
            currentSelectedSucursal = item.config.sucursal; // <--- Se setea la sucursal
            
            // --- 1. Poblar la sección de Detalles ---
            const product = servicesList.find(p => p.title === currentServiceTitle);
            if (!product) return; 
            
            if (configServiceTitle) configServiceTitle.textContent = product.title;
            if (configServiceDescription) configServiceDescription.innerHTML = formatDescription(product.longDescription);
            if (configServicePrice && configServicePriceValue && product.precioBase) {
                configServicePriceValue.textContent = product.precioBase;
                configServicePrice.classList.remove('hidden');
            } else if (configServicePrice) {
                configServicePrice.classList.add('hidden');
            }
            if (configServiceOffer && product.oferta) {
                configServiceOffer.textContent = product.oferta;
                configServiceOffer.classList.remove('hidden');
            } else if (configServiceOffer) {
                configServiceOffer.classList.add('hidden');
            }
            if (product.youtubeId && configVideoContainer && configServiceImage) {
                configVideoContainer.innerHTML = `<iframe class="w-full aspect-video rounded-lg" src="https://www.youtube.com/embed/${product.youtubeId}" ...></iframe>`;
                configVideoContainer.classList.remove('hidden');
                configServiceImage.classList.add('hidden');
            } else if (configServiceImage && configVideoContainer) {
                configServiceImage.src = product.imageUrl;
                configServiceImage.alt = product.title;
                configVideoContainer.classList.add('hidden');
                configServiceImage.classList.remove('hidden');
            }
            
            // --- 2. Preparar el formulario ---
            resetConfigForm(); // Resetea los menús
            // NO LLAMAR a resetConfigFlow()
            
            // --- 3. Iniciar la cadena de menús dinámicos Y SELECCIONAR VALORES ---
            setTimeout(() => {
                // Seleccionar Sucursal guardada
                setDropdownValue(sucursalConfigToggle, item.config.sucursal);
                currentSelectedSucursal = item.config.sucursal;

                // Simular clic en "Crear Servicio" para mostrar el resto
                if (createServiceBtn) createServiceBtn.disabled = true; // Deshabilitar para que no pueda cambiar sucursal
                if (configStep0) configStep0.classList.add('hidden'); // Ocultar
                
                // Rellenar menús
                handleServiceChange(); 
                setDropdownValue(paperSizeToggle, item.config.tamano);

                handleSizeChange(); 
                setDropdownValue(paperTypeToggle, item.config.papel);
                
                handlePaperChange();
                setDropdownValue(carasToggle, item.config.caras);
                
                handleCarasChange(); 
                setDropdownValue(detallesToggle, item.config.detalles);
                
                // 4. Mostrar visor
                fileObjectURL = item.fileURL; 
                if (fileObjectURL) {
                    showFileViewer({ name: item.fileName, fileURL: item.fileURL });
                }
                if (configStep1FileUpload) configStep1FileUpload.classList.add('hidden');
                if (configStep2) configStep2.classList.remove('hidden');

                // 5. Cargar Inputs
                if (configCopies) configCopies.value = item.config.copies;
                // *** CORRECCIÓN BUG RANGO PÁGINAS ***: Si es 'N/A' o '' (vacío), mostrar vacío
                if (configPageRange) configPageRange.value = (item.config.pageRange === 'N/A' || item.config.pageRange === '') ? '' : item.config.pageRange;

                // 6. Actualizar costo y botón
                calculateCost();
                if (configSubmitBtn) configSubmitBtn.textContent = 'Actualizar Pedido';
                showPage('page-config');
            }, 50); // Pequeño delay
        }
        
        
        // Helper para 'editCartItem'
        function setDropdownValue(toggleBtn, value) {
            if (!toggleBtn || value === 'N/A') return;
            toggleBtn.querySelector('.dropdown-label').textContent = value;
            toggleBtn.dataset.value = value;
        }

        function removeCartItem(itemId) {
            const item = cart.find(item => item.id === itemId);
            if (item && item.fileURL) URL.revokeObjectURL(item.fileURL);
            cart = cart.filter(item => item.id !== itemId);
            updateCartCount();
            updateCartDisplay();
        }

        function loadCheckoutSummary() {
            if (!checkoutSummaryList || !checkoutTotal) return;
            checkoutSummaryList.innerHTML = '';
            let total = 0;
            cart.forEach(item => {
                checkoutSummaryList.innerHTML += `
                    <div class="flex justify-between items-start gap-3">
                        <div class="flex-grow">
                            <p class="font-semibold text-gray-800">${item.productTitle} (x${item.config.copies})</p>
                            <p class="text-sm text-gray-500 truncate w-40">${item.fileName}</p>
                        </div>
                        <p class="font-bold text-gray-800">$${item.cost.toFixed(2)}</p>
                    </div>`;
                total += item.cost;
            });
            checkoutTotal.textContent = `$${total.toFixed(2)} MXN`;
        }
        
        // ----- LÓGICA DE BÚSQUEDA -----
        function handleSearch() {
            const query = searchBar.value.toLowerCase().trim();
            if (query.length < 2) {
                return;
            }
            
            const resultsList = document.getElementById('search-results-list');
            const noResultsEl = document.getElementById('search-no-results');
            if (!resultsList || !noResultsEl) return;
            
            resultsList.innerHTML = '';
            const matchingServices = new Set();
            
            // Buscar en todas las filas (Columnas A, B, C, D, E)
            allProductData.forEach(row => {
                const service = row[0];
                let found = false;
                for (let i = 0; i < 5; i++) { // Solo buscar en las primeras 5 columnas
                    if (row[i] && row[i].toLowerCase().includes(query)) {
                        found = true;
                        break;
                    }
                }
                
                if (found) {
                    matchingServices.add(service);
                }
            });
            
            // Renderizar los resultados
            if (matchingServices.size === 0) {
                noResultsEl.classList.remove('hidden');
            } else {
                noResultsEl.classList.add('hidden');
                matchingServices.forEach(serviceTitle => {
                    const product = servicesList.find(p => p.title === serviceTitle);
                    if (product) {
                        resultsList.innerHTML += `
                            <div class="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 transform hover:scale-105 hover:shadow-2xl">
                                <img src="${product.imageUrl}" alt="${product.title}" class="w-full h-56 object-cover">
                                <div class="p-6">
                                    <h3 class="text-2xl font-bold text-gray-800 mb-3">${product.title}</h3>
                                    <p class="text-gray-600 mb-5">${product.description}</p>
                                    <button data-service-title="${product.title}" class="w-full bg-blue-600 text-white font-bold py-3 px-5 rounded-lg shadow-md hover:bg-[#0033a0] transition-colors duration-300 configure-btn-search">
                                        Configurar Pedido
                                    </button>
                                </div>
                            </div>`;
                    }
                });
                
                // Añadir listener para los nuevos botones de resultados
                resultsList.querySelectorAll('.configure-btn-search').forEach(btn => {
                    btn.addEventListener('click', () => {
                        loadProductConfiguration(btn.dataset.serviceTitle);
                    });
                });
            }
            
            showPage('page-search-results');
        }

        /* =================================================================== */
        /* ========== 💳 INICIO: LÓGICA DE PAGO CONEKTA 💳 ========== */
        /* =================================================================== */
        
        // Configuración de Conekta (Front-End)
        Conekta.setPublicKey('key_SmjBYbAsKGRDQgfTf4ngYxp'); // Usa tu llave pública de Conekta
        
        function conektaErrorResponseHandler(response) {
            console.error('Error de Conekta (Front-End):', response);
            const errorEl = document.getElementById('card-errors');
            if (errorEl) errorEl.textContent = response.message_to_purchaser;
            
            if (paymentSubmitBtn) paymentSubmitBtn.disabled = false;
            const loadingOverlay = document.getElementById('loading-overlay');
            if (loadingOverlay) loadingOverlay.classList.add('hidden');
        }
        
        function conektaSuccessResponseHandler(token) {
            
            const MI_BACKEND_URL = `${RENDER_SERVER_URL}/procesar-pago`;
        
            const userName = document.getElementById('checkout-name').value;
            const userPhone = document.getElementById('checkout-phone').value;
            const userEmail = document.getElementById('checkout-email').value;
            const sucursal = sucursalToggle.dataset.value;
            const orderTotal = cart.reduce((total, item) => total + item.cost, 0);
        
            const payload = {
                token_id: token.id, 
                customer_info: {
                    name: userName, phone: userPhone, email: userEmail, sucursal: sucursal
                },
                cart_items: cart.map(item => ({ 
                    productTitle: item.productTitle,
                    fileName: item.fileName,
                    config: item.config,
                    cost: item.cost
                })),
                total_frontend: orderTotal 
            };
            
            fetch(MI_BACKEND_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            .then(response => response.json().then(data => ({ ok: response.ok, data })))
            .then(result => {
                
                if (result.ok && result.data.status === 'success') {
                    console.log("¡Pago exitoso! Order ID:", result.data.orderId);
                    
                    sendToGoogleScript(payload.customer_info, result.data.orderId, orderTotal);

                    if (successUserName) successUserName.textContent = `¡Gracias por tu compra, ${userName.split(' ')[0]}!`;
                    if (orderNumber) orderNumber.textContent = `#${result.data.orderId}`;
                    if (successSucursal) successSucursal.textContent = sucursal;
                    if (successOrderDetails) {
                        successOrderDetails.innerHTML = '';
                        cart.forEach(item => { 
                            successOrderDetails.innerHTML += `<p>${item.productTitle} (x${item.config.copies}) - $${item.cost.toFixed(2)}</p>`;
                        });
                    }
                    if (successTotal) successTotal.textContent = `$${orderTotal.toFixed(2)} MXN`;

                    cart.forEach(item => { if (item.fileURL) URL.revokeObjectURL(item.fileURL); });
                    cart = [];
                    updateCartCount();
                    showPage('page-success');
                    
                } else {
                    conektaErrorResponseHandler({ message_to_purchaser: result.data.message || 'Pago declinado.' });
                }
            })
            .catch(error => {
                console.error('Error fatal hablando con el back-end:', error);
                conektaErrorResponseHandler({ message_to_purchaser: 'Error de conexión. Intenta más tarde.' });
            });
        }
        
        async function handleCheckoutSubmit(event) {
            event.preventDefault(); 
            const errorEl = document.getElementById('card-errors');
            const sucursal = (cart.length > 0) ? cart[0].config.sucursal : null;

            if(errorEl) errorEl.textContent = ''; 
            
            if (!sucursal) {
                 alert('Error: No se ha seleccionado una sucursal en el carrito.');
                 return;
            }

            if (!acceptTermsCheckbox || !acceptTermsCheckbox.checked) {
                alert('Debes aceptar los Términos y Condiciones y el Aviso de Privacidad para continuar.');
                return;
            }

            document.getElementById('loading-overlay').classList.remove('hidden');
            if (paymentSubmitBtn) paymentSubmitBtn.disabled = true;

            Conekta.Token.create(
                checkoutForm, 
                conektaSuccessResponseHandler, 
                conektaErrorResponseHandler
            );
        }

        async function sendToGoogleScript(customerInfo, orderId, orderTotal) {
            const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwJCt94Y0LL2aPk3n5ypAac1jfEAYAgTyApfT_FQOyyaWTRKBm3PX7DV9MD2mfkP1xvcw/exec'; 
            
             let orderSummaryText = [];
            cart.forEach(item => {
                orderSummaryText.push(
                    `${item.productTitle} (x${item.config.copies}) - $${item.cost.toFixed(2)}`
                );
            });

            const payload = {
                orderId: orderId,
                customer: customerInfo,
                sucursal: customerInfo.sucursal,
                total: orderTotal,
                summary: orderSummaryText.join('\n'),
                items: await Promise.all(cart.map(async (item) => {
                    let fileData = item.fileData;
                    if (!fileData && item.fileURL) {
                        try {
                            const response = await fetch(item.fileURL);
                            const blob = await response.blob();
                            fileData = await fileToBase64(blob);
                        } catch (e) {
                            console.error("Error regenerando Base64:", e);
                            fileData = null; 
                        }
                    }
                    return {
                        fileName: item.fileName,
                        fileData: fileData, 
                        mimeType: 'application/pdf',
                        config: item.config,
                        cost: item.cost
                    };
                }))
            };
            
            try {
                const response = await fetch(WEB_APP_URL, {
                    method: 'POST',
                    mode: 'cors',
                    redirect: 'follow',
                    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                    body: JSON.stringify(payload)
                });
                const result = await response.json();
                if (result.status === 'success') {
                    console.log("Datos de archivos guardados en Google Script.");
                } else {
                    console.error("Error al guardar en Google Script:", result.message);
                }
            } catch (error) {
                console.error("Error de red al contactar Google Script:", error);
            }
        }
        
    </script>

