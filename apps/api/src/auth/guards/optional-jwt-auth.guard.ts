import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Like JwtAuthGuard, but never blocks the request: a missing or invalid
 * token just leaves req.user unset instead of throwing. Used on public
 * endpoints that behave differently for authenticated admins (e.g. category
 * listings including unpublished items). AuthGuard#canActivate always
 * returns true unless handleRequest throws, so overriding handleRequest
 * alone is enough to make auth optional.
 */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = unknown>(_err: unknown, user: unknown): TUser {
    return (user || null) as TUser;
  }
}
