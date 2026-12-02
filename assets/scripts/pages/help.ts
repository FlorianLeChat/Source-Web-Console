// Importation de la feuille de style.
import $ from "jquery";
import "../../styles/desktop/help.scss";

// Importation des fonctions et constantes communes.
import "../global";

//
// Permet de contrôler le mécanisme de basculement de la section
//  des questions/réponses de la page.
//  Source : https://www.w3schools.com/howto/howto_js_collapsible.asp
//
$( "#faq" ).on( "click", "button", ( event ) =>
{
	// On bascule d'abord l'état d'activation du bouton.
	const target = $( event.target );
	target.toggleClass( "active" );
	target.attr( "aria-expanded", String( target.hasClass( "active" ) ) );

	// On récupère alors l'élément suivant le bouton.
	//  Note : on doit récupérer ici un élément <p>.
	const content = target.next();

	// On vérifie ensuite si une taille maximale a été définie.
	if ( content.css( "maxHeight" ) !== "0px" )
	{
		// Si c'est le cas, on supprime nos règles personnalisées.
		content.removeAttr( "style" );
	}
	else
	{
		// Dans le cas contraire, on définit plusieurs règles pour
		//  permettre l'apparition du paragraphe.
		content.css( {
			maxHeight: `${ content.prop( "scrollHeight" ) }px`,
			paddingTop: "0.5rem",
			paddingBottom: "0.5rem"
		} );
	}
} );