import $ from "jquery";

//
// Permet d'afficher des notifications textuelles après une action.
//  Source : https://www.w3schools.com/howto/howto_js_snackbar.asp
//
const notifications = $( "#notifications" );
const messageQueue: Record<number, [ string, number ]> = {};
let isInBounds = false;
let lastText: string;
let counter = 1;
let timer: NodeJS.Timeout | undefined;
let loop: NodeJS.Timeout | undefined;

export function addQueuedNotification( text: string, type: number )
{
	// On vérifie d'abord si le texte de la notification n'est pas
	//  vide ou si le texte n'est pas une page HTML.
	if ( text.includes( "<!DOCTYPE html>" ) )
	{
		return;
	}

	// On ajoute enfin la notification dans une file d'attente
	//  afin d'être traitée les uns après les autres.
	messageQueue[ counter ] = [ text.substring( 0, 500 ), type ];
	counter++;
}

function processNotification( text: string, type: number )
{
	// On vérifie tout d'abord si une notification est déjà
	//  actuellement visible.
	if ( notifications.is( ":visible" ) )
	{
		// On vérifie également si le texte de la notification
		//  n'est pas le même que le précédent pour éviter de
		//  créer une notification inutilement.
		if ( text === lastText )
		{
			return true;
		}

		return false;
	}

	lastText = text;

	// On apparaître ensuite le bloc avant de définir
	//  le texte passé en paramètre de la fonction.
	notifications.find( "span" ).text( text );
	notifications.addClass( "show" );

	// On récupère après l'icône associé au conteneur.
	const icon = notifications.find( "i" );

	// On vérifie alors le type de notification.
	if ( type === 1 )
	{
		// Cette notification est une erreur.
		notifications.addClass( "error" );
		icon.addClass( "bi-exclamation-octagon-fill" );
	}
	else if ( type === 2 )
	{
		// Cette notification est une validation.
		notifications.addClass( "success" );
		icon.addClass( "bi-check-square-fill" );
	}
	else if ( type === 3 )
	{
		// Cette notification est une information.
		notifications.addClass( "info" );
		icon.addClass( "bi-info-square-fill" );
	}

	loop = setInterval( () =>
	{
		// On vérifie si la souris est actuellement dans la zone
		//  de la notification pour ne pas la supprimer.
		if ( isInBounds )
		{
			// Si c'est le cas, alors on supprime le minuteur
			//  pour ne pas supprimer la notification.
			if ( timer )
			{
				clearTimeout( timer );
				timer = undefined;
			}

			return;
		}

		// Dans le cas contraire, on attend 5 secondes avant
		//  de supprimer la notification avec une animation.
		if ( !timer )
		{
			timer = setTimeout( () =>
			{
				// Déclenchement de l'animation de sortie.
				notifications.addClass( "hide" );

				setTimeout( () =>
				{
					// Suppression de la notification.
					icon.removeAttr( "class" );
					notifications.removeAttr( "class" );

					// Suppression des minuteurs.
					isInBounds = false;

					clearTimeout( loop );
					clearTimeout( timer );

					loop = undefined;
					timer = undefined;
				}, 250 );
			}, 4750 );
		}
	}, 500 );

	// On retourne enfin cette variable pour signifier à la file
	//  d'attente que la notification a été créée avec succès.
	return true;
}

notifications.on( "mouseenter focusin", () =>
{
	// Entrée de la souris dans la zone de la notification.
	isInBounds = true;
} );

notifications.on( "mouseleave focusout", () =>
{
	// Sortie de la souris de la zone de la notification.
	isInBounds = false;
} );

setInterval( () =>
{
	// On récupère d'abord toutes les clés disponibles dans
	//  la file d'attente des notifications.
	const keys: number[] = Object.keys( messageQueue ).map( ( key ) => Number.parseInt( key, 10 ) );

	// On vérifie alors si la file n'est pas vide avant de
	//  continuer son traitement.
	if ( keys.length > 0 )
	{
		// On récupère ensuite les données associées à la première
		//  notification de la file afin de la traiter.
		const notification = messageQueue[ keys[ 0 ] ];
		const state = processNotification( notification[ 0 ], notification[ 1 ] );

		if ( state )
		{
			// Si la notification a été créée, alors on supprime les
			//  données de la file d'attente pour la prochaine.
			delete messageQueue[ keys[ 0 ] ];
		}
	}
}, 500 );

//
// Permet d'ouvrir la boîte de dialogue commune afin de demander
//  une confirmation ou une ou plusieurs valeurs à l'utilisateur.
//  Note : la valeur « null » signifie une annulation de la demande.
//
export interface DialogField {
	name: string;
	label: string;
	type?: string;
	value?: string;
}

export function openDialog( message: string, fields: DialogField[] = [] )
{
	// On récupère d'abord les éléments de la boîte de dialogue.
	const dialog = $( "#dialog" );
	const element = dialog[ 0 ] as HTMLDialogElement;
	const container = dialog.find( "div" ).empty();

	// On définit ensuite le message de la demande.
	dialog.find( "p" ).text( message ).prop( "hidden", !message );
	dialog.attr( "aria-labelledby", message ? "dialog-message" : "dialog-label-0" );

	// On génère après les champs de saisie demandés.
	fields.forEach( ( field, index ) =>
	{
		$( "<label>", { for: `dialog-field-${ index }`, id: `dialog-label-${ index }` } )
			.text( field.label )
			.appendTo( container );

		$( "<input>", {
			id: `dialog-field-${ index }`,
			name: field.name,
			type: field.type ?? "text",
			value: field.value ?? "",
			spellcheck: false,
			autocomplete: field.type === "password" ? "new-password" : "off",
			autocapitalize: "off"
		} ).appendTo( container );
	} );

	// On place enfin le focus sur l'annulation pour les simples
	//  confirmations afin d'éviter une validation accidentelle.
	dialog.find( "[value = cancel]" ).prop( "autofocus", fields.length === 0 );

	return new Promise<Record<string, string> | null>( ( resolve ) =>
	{
		dialog.off( "close keydown" );

		dialog.on( "keydown", "input", ( event ) =>
		{
			// La touche « Entrée » valide la saisie (et non l'annulation).
			if ( event.key === "Enter" )
			{
				event.preventDefault();
				element.close( "confirm" );
			}
		} );

		dialog.on( "close", () =>
		{
			// Récupération des valeurs saisies en cas de validation.
			if ( element.returnValue !== "confirm" )
			{
				resolve( null );
				return;
			}

			const values: Record<string, string> = {};

			container.find( "input" ).each( ( _index, input ) =>
			{
				const target = input as HTMLInputElement;
				values[ target.name ] = target.value;
			} );

			resolve( values );
		} );

		element.returnValue = "";
		element.showModal();
	} );
}

//
// Permet de demander une confirmation à l'utilisateur avant
//  la réalisation d'une action sensible.
//
export async function askConfirmation( message: string )
{
	return ( await openDialog( message ) ) !== null;
}

//
// Permet de demander une valeur à l'utilisateur.
//
export async function askValue( label: string, value = "" )
{
	return ( await openDialog( "", [ { name: "value", label, value } ] ) )?.value ?? null;
}

//
// Permet d'envoyer les commandes et actions vers un serveur distant.
//
export async function sendRemoteAction( token: string, route: string, action: string, value = "" )
{
	// On réalise d'abord la requête AJAX.
	const response = await window.proxyFetch( route, {
		method: "POST",
		headers: {
			"Content-Type": "application/x-www-form-urlencoded"
		},
		body: new URLSearchParams( {
			// Jeton de sécurité (CSRF).
			token,

			// Action qui doit être réalisée à distance.
			action,

			// Valeur possiblement associée à une commande.
			value
		} )
	} );

	// On affiche ensuite un message de confirmation ou d'erreur
	//  si nécessaire en fonction du résultat de la requête.
	const text = await response.text();

	if ( text )
	{
		addQueuedNotification( text, response.ok ? 3 : 1 );
	}

	// On retourne enfin le résultat de la requête.
	return response.ok;
}

//
// Permet d'exécuter une action rapide (arrêt, redémarrage, etc.)
//  après confirmation de l'utilisateur si nécessaire.
//
export async function executeQuickAction( button: JQuery<HTMLElement> )
{
	// On demande d'abord une confirmation pour les actions sensibles.
	const message = window.confirm_action.replace( "%s", button.text().trim() );

	if ( button.is( "[data-confirm]" ) && !( await askConfirmation( message ) ) )
	{
		return;
	}

	// Blocage du bouton pour éviter les abus.
	const parent = button.closest( "li" );

	parent.addClass( "disabled" );
	button.prop( "disabled", true );

	// Exécution de la requête d'action.
	const state = await sendRemoteAction(
		button.data( "token" ),
		button.data( "route" ),
		button.data( "action" )
	);

	if ( !state )
	{
		// Libération du bouton en cas d'erreur.
		parent.removeClass( "disabled" );
		button.prop( "disabled", false );
	}
}