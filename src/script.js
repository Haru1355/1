/**
 * Генерирует штрих-код
 * @param {string} type - тип штрих-кода
 * @param {string} inputId - ID поля ввода
 * @param {string} outputId - ID элемента для вывода
 */
function generateBarcode(type, inputId, outputId) {
	// Получаем данные из поля ввода
	const input = document.getElementById(inputId);
	const data = input.value.trim();	

	// Валидация данных
	if (!validateBarcode(type, data)) {
		alert(`Ошибка: недопустимые символы для типа ${type.toUpperCase()}`);
		return;
	}

	// Получаем элемент для вывода
	const output = document.getElementById(outputId);
	output.innerHTML = ''; // Очищаем

	try {
		// Создаем canvas
		const canvas = document.createElement('canvas');

		// Настройки генерации
		const options = {
			bcid: type,
			text: data,
			scale: 3,
			height: 10,
			includetext: true,
			textxalign: 'center',
			backgroundcolor: 'FFFFFF',
			padding: 10,
		};

		// Генерируем штрих-код
		bwipjs.toCanvas(canvas, options);

		// Добавляем canvas на страницу
		output.appendChild(canvas);

		// Добавляем ссылку для скачивания
		addDownloadLink(canvas, `barcode_${type}_${data}.png`, output);

		// Логируем успешную генерацию
		console.log(`✅ ${type} сгенерирован: ${data}`);
	} catch (error) {
		output.innerHTML = `<p style="color: red;">Ошибка: ${error.message}</p>`;
		console.error(error);
	}
}

/**
 * Валидация данных для разных типов штрих-кодов
 */
function validateBarcode(type, data) {
	if (!data || data.length === 0) return false;

	switch (type) {
		case 'ean13':
			return /^\d{12,13}$/.test(data);
		case 'upca':
			return /^\d{12}$/.test(data);
		case 'code39':
			return /^[A-Z0-9\-\$\%\+\/\.\ ]+$/.test(data.toUpperCase());
		case 'code128':
			return true; // Code128 принимает почти всё
		default:
			return true;
	}
}

/**
 * Добавляет ссылку для скачивания PNG
 */
function addDownloadLink(canvas, filename, parent) {
	// Создаем ссылку
	const link = document.createElement('a');
	link.href = canvas.toDataURL('image/png');
	link.download = filename;
	link.className = 'download-link';
	link.innerHTML = '📥 Скачать PNG';

	// Добавляем на страницу
	parent.appendChild(link);

	// Добавляем кнопку копирования
	const copyBtn = document.createElement('button');
	copyBtn.className = 'btn btn-info';
	copyBtn.innerHTML = '📋 Копировать';
	copyBtn.style.marginLeft = '10px';
	copyBtn.onclick = () => copyToClipboard(canvas);

	parent.appendChild(copyBtn);
}

/**
 * Копирует изображение в буфер обмена
 */
async function copyToClipboard(canvas) {
	try {
		const blob = await new Promise(resolve => canvas.toBlob(resolve));
		await navigator.clipboard.write([
			new ClipboardItem({
				[blob.type]: blob,
			}),
		]);
		alert('✅ Изображение скопировано в буфер обмена');
	} catch (err) {
		console.error('Ошибка копирования:', err);
		alert('❌ Не удалось скопировать изображение');
	}
}

/**
 * Генерирует все штрих-коды
 */
function generateAllBarcodes() {
	generateBarcode('ean13', 'ean13-input', 'ean13-output');
	generateBarcode('code39', 'code39-input', 'code39-output');
	generateBarcode('code128', 'code128-input', 'code128-output');
	generateBarcode('upca', 'upca-input', 'upca-output');
}

/**
 * Сохраняет все штрих-коды как PNG
 */
function saveAllBarcodes() {
	const barcodes = [
		{ type: 'ean13', input: 'ean13-input' },
		{ type: 'code39', input: 'code39-input' },
		{ type: 'code128', input: 'code128-input' },
		{ type: 'upca', input: 'upca-input' },
	];

	barcodes.forEach((barcode, index) => {
		setTimeout(() => {
			const input = document.getElementById(barcode.input);
			const data = input.value.trim();

			if (!validateBarcode(barcode.type, data)) {
				alert(`Данные для ${barcode.type} некорректны, пропускаем`);
				return;
			}

			try {
				const canvas = document.createElement('canvas');
				bwipjs.toCanvas(canvas, {
					bcid: barcode.type,
					text: data,
					scale: 3,
					height: 10,
					includetext: true,
				});

				const link = document.createElement('a');
				link.href = canvas.toDataURL('image/png');
				link.download = `barcode_${barcode.type}_${data}.png`;
				link.click();
			} catch (error) {
				console.error(`Ошибка сохранения ${barcode.type}:`, error);
			}
		}, index * 500); // Задержка 0.5 сек между сохранениями
	});
}
/**
 * Инициализация при загрузке страницы
 */
document.addEventListener('DOMContentLoaded', () => {
	console.log('Страница загружена. Библиотека bwip-js:', !!bwipjs);

	// Генерируем примеры при загрузке
	setTimeout(generateAllBarcodes, 500);

	// Добавляем обработчики для полей ввода
	const inputs = document.querySelectorAll('.barcode-input');
	inputs.forEach(input => {
		input.addEventListener('keypress', e => {
			if (e.key === 'Enter') {
				const card = input.closest('.barcode-card');
				const button = card.querySelector('button');
				if (button) button.click();
			}
		});
	});
});
