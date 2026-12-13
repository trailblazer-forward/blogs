document.addEventListener('DOMContentLoaded', function() {
  const readOnlyItems = document.querySelectorAll('li > p:not(.enabled) .task-list-item-checkbox');

  readOnlyItems.forEach(function(item) {
    if (item) {
      item.disabled = true;
    }
  });
});
