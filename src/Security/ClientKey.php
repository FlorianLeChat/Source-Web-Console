<?php

//
// Clé d'un client dans les limiteurs de requêtes : son adresse IPv4 complète
//  ou le préfixe /64 de son adresse IPv6. Un fournisseur d'accès attribue un /64
//  entier à un seul abonné, qui pourrait sinon tirer une nouvelle adresse
//  à chaque requête et ne jamais atteindre la limite.
//
namespace App\Security;

use Symfony\Component\HttpFoundation\IpUtils;
use Symfony\Component\HttpFoundation\Request;

final class ClientKey
{
    // Nombre d'octets d'une adresse IPv6 mis à zéro depuis la fin : les 8 octets après le préfixe /64.
    private const IPV6_HOST_BYTES = 8;

    //
    // Clé du client de la requête, `127.0.0.1` lorsque la requête ne provient
    //  d'aucune adresse, comme dans une commande.
    //
    public static function fromRequest(Request $request): string
    {
        return IpUtils::anonymize($request->getClientIp() ?? "127.0.0.1", 0, self::IPV6_HOST_BYTES);
    }
}
