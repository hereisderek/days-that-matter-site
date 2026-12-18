// Closes the contents menu on phones after a link in it is tapped. No network, no storage.
document.querySelector('.toc-m')?.addEventListener('click',(e)=>{if(e.target.closest('a'))e.currentTarget.open=false;});
