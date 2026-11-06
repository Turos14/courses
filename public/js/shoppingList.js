// --- GÉNÉRATION ET COMPILATION FINALE DE LA LISTE ---
// Logique d'agrégation partagée par tous les calendriers (js/calendar.js), qui
// produisent chacun un `dishCounts` ({ dishId: nombre de fois utilisé }) depuis leurs
// propres jours/petit-déjeuner.
// `dishLookup(id)` doit renvoyer `{ name, ingredients }` pour un id de plat donné ;
// par défaut on cherche dans `window.dishes` (les plats du navigateur courant), mais
// un calendrier sauvegardé/importé peut fournir son propre instantané de plats
// (`dishesSnapshot`) pour rester correct même si le plat a été modifié/supprimé depuis.
window.buildShoppingListItems = function (dishCounts, customIngredientsList, dishLookup) {
    var lookup = dishLookup || function (id) {
        return window.dishes.find(function (d) { return d.id === id; });
    };
    var ingredientsMap = {};

    // Regroupement par nom seul (insensible à la casse) : un même ingrédient présent
    // dans plusieurs plats avec des quantités différentes (ex. "Pâte feuilletée" sans
    // quantité dans un plat, "2" dans un autre) doit former UNE seule ligne, pas deux.
    // Chaque quantité distincte est conservée dans `parts` pour être additionnée ensuite
    // (voir combineQuantities).
    function addToMap(formattedName, qty, count, originText) {
        var groupKey = formattedName.toLowerCase();
        if (!ingredientsMap[groupKey]) {
            ingredientsMap[groupKey] = { name: formattedName, parts: {}, totalCount: 0, origins: [] };
        }
        var group = ingredientsMap[groupKey];
        var partKey = qty.toLowerCase();
        if (!group.parts[partKey]) group.parts[partKey] = { qty: qty, count: 0 };
        group.parts[partKey].count += count;
        group.totalCount += count;
        group.origins.push(originText);
    }

    // 1. Ingrédients issus des plats comptabilisés
    Object.keys(dishCounts).forEach(function (dishId) {
        var multiplier = dishCounts[dishId];
        if (!(multiplier > 0)) return;
        var dish = lookup(dishId);
        if (!dish) return;
        dish.ingredients.forEach(function (ing) {
            var formattedName = ing.n.trim();
            if (!formattedName) return;
            formattedName = formattedName.charAt(0).toUpperCase() + formattedName.slice(1).toLowerCase();
            var qty = (ing.q || '').trim();
            var originText = dish.name + (multiplier > 1 ? ` (x${multiplier})` : '');
            addToMap(formattedName, qty, multiplier, originText);
        });
    });

    // 2. Ingrédients isolés (et petits-déjeuners, mêmes forme/traitement — voir
    // js/calendar.js) ajoutés à la volée. `originLabel` permet à l'appelant de distinguer
    // leur provenance dans la liste finale sans dupliquer cette logique d'agrégation ;
    // par défaut ("Ajout direct") pour les ingrédients isolés classiques.
    (customIngredientsList || []).forEach(function (ing) {
        var formattedName = ing.name.trim();
        if (!formattedName) return;
        formattedName = formattedName.charAt(0).toUpperCase() + formattedName.slice(1).toLowerCase();
        var qty = (ing.qty || '').trim();
        var originText = (ing.originLabel || 'Ajout direct') + (ing.count > 1 ? ` (x${ing.count})` : '');
        addToMap(formattedName, qty, ing.count, originText);
    });

    var sortedKeys = Object.keys(ingredientsMap).sort(function (a, b) {
        return ingredientsMap[a].name.localeCompare(ingredientsMap[b].name);
    });

    return sortedKeys.map(function (key) {
        var obj = ingredientsMap[key];
        var parts = Object.keys(obj.parts).map(function (k) { return obj.parts[k]; });
        // Une seule quantité (cas le plus courant) : affichage inchangé, "qté" + "xN".
        // Plusieurs quantités : on les additionne en une quantité totale, déjà
        // multipliée par le nombre d'utilisations, d'où totalCount = 1.
        var single = parts.length === 1;
        return {
            id: 'final-' + Math.random().toString(36).substr(2, 9),
            name: obj.name,
            qty: single ? parts[0].qty : combineQuantities(parts),
            totalCount: single ? obj.totalCount : 1,
            origins: obj.origins
        };
    });
};

// Additionne des quantités en texte libre ({ qty, count }[]) : les nombres de même unité
// sont sommés ("200 g" x1 + "300 g" x1 → "500 g"), une quantité vide compte pour 1 unité
// sans unité, et tout ce qui n'est pas un nombre ("un peu") est gardé tel quel.
function combineQuantities(parts) {
    var byUnit = {};
    var unitOrder = [];
    var texts = [];
    parts.forEach(function (p) {
        var q = p.qty.trim();
        var match = q === '' ? ['', '1', '', ''] : q.match(/^(\d+(?:[.,]\d+)?)(\s*)(.*)$/);
        if (!match) {
            texts.push(q + (p.count > 1 ? ' (x' + p.count + ')' : ''));
            return;
        }
        var unit = match[3].trim();
        var unitKey = unit.toLowerCase();
        if (!byUnit[unitKey]) {
            byUnit[unitKey] = { unit: unit, sep: match[2] ? ' ' : '', total: 0 };
            unitOrder.push(unitKey);
        }
        byUnit[unitKey].total += parseFloat(match[1].replace(',', '.')) * p.count;
    });
    var numbers = unitOrder.map(function (k) {
        var u = byUnit[k];
        var n = String(Math.round(u.total * 100) / 100).replace('.', ',');
        return u.unit ? n + u.sep + u.unit : n;
    });
    return numbers.concat(texts).join(' + ');
}

window.renderFinalList = function () {
    var container = document.getElementById('shopping-list-container');
    container.innerHTML = '';

    if (window.shoppingListItems.length === 0) {
        container.innerHTML = '<div class="no-data">Votre liste de courses est vide.</div>';
        document.getElementById('items-count-badge').textContent = '0 article';
        document.getElementById('btn-clear-checked').classList.add('hidden');
        return;
    }

    var ul = document.createElement('ul');
    ul.className = 'shopping-list';

    window.shoppingListItems.forEach(function (item) {
        var isChecked = window.shoppingListChecked.has(item.id);
        var li = document.createElement('li');
        li.className = `shopping-item ${isChecked ? 'checked' : ''}`;
        li.id = `item-list-${item.id}`;

        li.onclick = function () {
            toggleItemCheck(item.id);
        };

        var originsText = item.origins ? item.origins.join(', ') : '';

        li.innerHTML = `
            <div class="circle-check">
                <span class="checkmark">${isChecked ? '✓' : ''}</span>
            </div>
            <div class="shopping-item-content">
                <div class="ing-header-row">
                    <span class="ing-name-title">${item.name}</span>
                    ${item.qty ? `<span class="ing-qty-badge">${item.qty}</span>` : ''}
                    <span class="ing-counter">x${item.totalCount}</span>
                </div>
                ${originsText ? `<div class="ing-origin-text">📍 ${originsText}</div>` : ''}
            </div>
        `;
        ul.appendChild(li);
    });

    container.appendChild(ul);
    updateListBadge();
};

function toggleItemCheck(itemId) {
    var li = document.getElementById(`item-list-${itemId}`);
    if (window.shoppingListChecked.has(itemId)) {
        window.shoppingListChecked.delete(itemId);
        if (li) {
            li.classList.remove('checked');
            li.querySelector('.checkmark').textContent = '';
        }
    } else {
        window.shoppingListChecked.add(itemId);
        if (li) {
            li.classList.add('checked');
            li.querySelector('.checkmark').textContent = '✓';
        }
    }
    saveLocalData();
    updateListBadge();
}

function updateListBadge() {
    var total = window.shoppingListItems.length;
    var checkedCount = window.shoppingListChecked.size;
    document.getElementById('items-count-badge').textContent = `${checkedCount} / ${total} coché${total > 1 ? 's' : ''}`;

    var btnClear = document.getElementById('btn-clear-checked');
    if (checkedCount > 0) {
        btnClear.classList.remove('hidden');
    } else {
        btnClear.classList.add('hidden');
    }
}

window.clearCheckedItems = function () {
    window.shoppingListItems = window.shoppingListItems.filter(function (item) {
        return !window.shoppingListChecked.has(item.id);
    });
    window.shoppingListChecked.clear();
    saveLocalData();
    window.renderFinalList();
};
